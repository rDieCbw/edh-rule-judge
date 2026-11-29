import type { ChatMessage } from '../../shared';
import {
  AnswerParseError,
  degradeAnswerForCitationWarning,
  enforceVerdictForCoverageRegime,
  markdownToJudgePayload,
  renderJudgeAnswerMarkdown,
  splitThinkingAndAnswerMarkdown,
  type JudgeAnswerPayload,
} from '../judge';
import {
  buildProcessingResult,
  citationWarningFromFinalList,
  composeAnswerFromChronologyAndGloss,
  finalizeAuthoritativeCitations,
  renderChronology,
  validateExplanationAgainstTrail,
  type NarrativeBundle,
  type ProcessingResult,
} from '../engine';
import type {
  AuditorScope,
  CoverageRegime,
  DegradedReason,
  InsufficientReason,
  RuleReachKind,
  RulesGraphNode,
} from '../rag';
import type { ResolveOutcome } from '../game-state';
import {
  extractThinkBlocks,
  filterCitationsToAllowed,
} from './answer-postprocess';
import { validateCitationsByTier } from './citation-validate';
import type { LocalAiRuntimePort, TurnEvent } from './contracts';
import { EXPLANATION_MAX_TOKENS } from './enrich-engine-explanation';

export type StreamJudgeAnswerResult = {
  /** Canonical Markdown only — raw model reasoning is discarded. */
  assistantMessage: string;
  markdown: string;
  /** Always empty; kept for call-site compatibility (not persisted in telemetry). */
  thinking: string;
  payload: JudgeAnswerPayload;
  citations: string[];
  citationWarning: string | null;
  coverageRegime: CoverageRegime;
  insufficientReason?: InsufficientReason;
  degraded: boolean;
  degradedReason: DegradedReason | null;
  answerSource: 'markdown_stream' | 'markdown_fallback';
  finishReason: string | null;
  processingResult: ProcessingResult | null;
  integrityOk: boolean | null;
  narrativeStepCount: number | null;
  rewritten: boolean;
  generatedChars: number;
  generationLatencyMs: number;
};

/**
 * Stream free-form Markdown judge answer (no JSON schema), then post-process
 * verdict/citations into a canonical Markdown payload.
 */
export async function* streamJudgeMarkdownAnswer(input: {
  runtime: LocalAiRuntimePort;
  messages: ChatMessage[];
  queryText: string;
  englishCanonicals: string[];
  glossarySeeds: string[];
  seeds: string[];
  ruleSetNodes: RulesGraphNode[];
  reachByRef: Record<string, RuleReachKind>;
  requiredChecks: string[];
  allowedCitationRefs: Set<string>;
  scope: AuditorScope;
  coverageRegime: CoverageRegime;
  insufficientReason?: InsufficientReason;
  engineAnswered?: boolean;
  hypothesisConditional?: boolean;
  hypothesisAssumptions?: string[];
  narrativeBundle?: NarrativeBundle | null;
  languageCode?: string;
  injectedRuleRefs?: string[];
  omittedPinRefs?: string[];
  trailCitedRuleRefs?: string[];
  resolutionStatus?: ResolveOutcome | null;
  trailValidationOk?: boolean;
  isCancelled?: () => boolean;
}): AsyncGenerator<TurnEvent, StreamJudgeAnswerResult> {
  const engineAnswered = input.engineAnswered === true;
  const hypothesisConditional = input.hypothesisConditional === true;
  const bundle = input.narrativeBundle ?? null;
  const useGlossPath = engineAnswered && bundle !== null;
  const coverageRegime = input.coverageRegime;
  const insufficientReason = input.insufficientReason;

  let degraded = false;
  let degradedReason: DegradedReason | null = null;
  let answerSource: 'markdown_stream' | 'markdown_fallback' = 'markdown_stream';
  let integrityOk: boolean | null = useGlossPath ? true : null;
  let explanationStatus: ProcessingResult['explanation']['status'] = 'complete';
  let finishReason: string | null = null;
  let streamed = '';
  const genStarted = performance.now();

  for await (const event of input.runtime.generate({
    messages: input.messages,
    stream: true,
    temperature: 0,
    maxTokens: EXPLANATION_MAX_TOKENS,
  })) {
    if (input.isCancelled?.()) {
      break;
    }
    if (event.type === 'token') {
      streamed += event.text;
      yield { type: 'token', text: event.text };
    }
    if (event.type === 'done') {
      finishReason = event.finishReason ?? null;
    }
  }

  const generationLatencyMs = Math.round(performance.now() - genStarted);
  const generatedChars = streamed.length;

  const extracted = extractThinkBlocks(streamed);
  const split = splitThinkingAndAnswerMarkdown(
    extracted.remainder || streamed,
  );
  // Discard any accidental reasoning; never persist or surface it.
  const answerMarkdown = split.answerMarkdown || extracted.remainder || streamed;

  let payload: JudgeAnswerPayload;
  let glossText = '';

  try {
    payload = markdownToJudgePayload(answerMarkdown);
    glossText = payload.answer;
  } catch (error) {
    if (!(error instanceof AnswerParseError)) {
      throw error;
    }
    degraded = true;
    degradedReason = 'parse_failure';
    answerSource = 'markdown_fallback';
    payload = {
      verdict:
        coverageRegime === 'insufficient' && !engineAnswered
          ? 'Insufficient'
          : engineAnswered
            ? 'Confirmed'
            : 'Conditional',
      assumptions: [],
      answer:
        answerMarkdown.trim() ||
        'The streamed answer could not be parsed. Ask again or simplify the question.',
      citations: [],
      missingInfo: [`Answer Markdown parse failure: ${error.message}`],
    };
  }

  const citeHints = {
    queryText: input.queryText,
    englishCanonicals: input.englishCanonicals,
    preferredRuleRefs: input.glossarySeeds.length
      ? input.glossarySeeds
      : input.seeds,
  };

  const runTier = (citations: string[]) => {
    const filtered = filterCitationsToAllowed(
      citations,
      input.allowedCitationRefs,
    );
    if (input.ruleSetNodes.length === 0) {
      return {
        citations: filtered,
        citationWarning:
          filtered.length === 0 && input.scope === 'local'
            ? 'no_citations_extracted'
            : null,
        coreRefs: [] as string[],
      };
    }
    const tiered = validateCitationsByTier({
      citations: filtered,
      seeds: input.glossarySeeds.length ? input.glossarySeeds : input.seeds,
      ruleSet: input.ruleSetNodes,
      reachByRef: input.reachByRef,
      hints: citeHints,
    });
    return {
      citations: tiered.citations,
      citationWarning: tiered.citationWarning,
      coreRefs: tiered.coreRefs,
    };
  };

  let tier = runTier(payload.citations);

  let chronologyOnly = false;
  if (useGlossPath && bundle) {
    const chronologyText = renderChronology(bundle, input.languageCode);
    const integrity = validateExplanationAgainstTrail({
      bundle,
      finalObjects: bundle.finalObjects,
      chronologyText,
      glossText: glossText || payload.answer,
    });
    integrityOk = integrity.ok;
    if (!integrity.ok) {
      chronologyOnly = true;
      degraded = true;
      degradedReason = degradedReason ?? 'citation_warning';
      explanationStatus = 'failed';
    }
    const composed = composeAnswerFromChronologyAndGloss({
      bundle,
      gloss: glossText || payload.answer,
      languageCode: input.languageCode,
      integrity,
      chronologyOnly,
      verdict: payload.verdict,
      assumptions: payload.assumptions,
      citations: payload.citations,
      missingInfo: payload.missingInfo,
      limits: payload.limits,
    });
    payload = composed.payload;
    explanationStatus = composed.processingExplanationStatus;
  }

  if (tier.citationWarning && !engineAnswered) {
    payload = degradeAnswerForCitationWarning(
      payload,
      tier.citationWarning,
      input.requiredChecks,
    );
    degraded = true;
    degradedReason = degradedReason ?? 'citation_warning';
    tier = runTier(payload.citations);
  }

  if (
    !engineAnswered &&
    payload.verdict === 'Confirmed' &&
    tier.citationWarning
  ) {
    payload = degradeAnswerForCitationWarning(
      payload,
      tier.citationWarning,
      input.requiredChecks,
    );
    degraded = true;
    degradedReason = degradedReason ?? 'citation_warning';
  }

  const enforced = enforceVerdictForCoverageRegime(payload, coverageRegime, {
    engineAnswered,
  });
  payload = enforced.payload;
  if (enforced.degraded) {
    degraded = true;
  }

  if (hypothesisConditional && payload.verdict !== 'Conditional') {
    const notes = (input.hypothesisAssumptions ?? []).map(
      (a) => `Hypothesis: ${a}`,
    );
    const note =
      notes[0] ??
      'Resolution used a hypothesis overlay; roles were not asserted as board facts.';
    const missingInfo = payload.missingInfo.includes(note)
      ? payload.missingInfo
      : [
          ...payload.missingInfo,
          ...notes.filter((n) => !payload.missingInfo.includes(n)),
        ];
    payload = {
      ...payload,
      verdict: 'Conditional',
      assumptions: [
        ...payload.assumptions,
        ...(input.hypothesisAssumptions ?? []).filter(
          (a) => !payload.assumptions.includes(a),
        ),
      ],
      missingInfo,
    };
    degraded = true;
    degradedReason = degradedReason ?? 'citation_warning';
  }

  const finalCitations = useGlossPath
    ? finalizeAuthoritativeCitations({
        trailCitedRuleRefs: (input.trailCitedRuleRefs ?? []).filter(
          (r) => r !== '500.1',
        ),
        llmCitations: tier.citations,
        injectedRuleRefs: input.injectedRuleRefs ?? [],
        omittedPinRefs: input.omittedPinRefs ?? [],
      })
    : tier.citations;

  const citationWarning = useGlossPath
    ? citationWarningFromFinalList(finalCitations, {
        scope: input.scope,
        requiredTrailRefs: (
          input.trailCitedRuleRefs ?? input.requiredChecks
        ).filter((r) => r !== '500.1'),
      })
    : tier.citationWarning;

  if (citationWarning && engineAnswered) {
    degraded = true;
    degradedReason = degradedReason ?? 'citation_warning';
    if (explanationStatus === 'complete') {
      explanationStatus = 'partial';
    }
  }

  payload = { ...payload, citations: finalCitations };
  const canonical = renderJudgeAnswerMarkdown(payload);
  const rewritten = canonical.trim() !== answerMarkdown.trim();
  const assistantMessage = canonical;

  const truncated = finishReason === 'length';
  const generationFailed =
    answerSource === 'markdown_fallback' || (truncated && !canonical.trim());

  const processingResult = buildProcessingResult({
    resolutionStatus:
      input.resolutionStatus ??
      (engineAnswered ? 'answered' : 'no_resolution'),
    trailValidationOk: input.trailValidationOk !== false && !!engineAnswered,
    explanationStatus,
    integrityOk: integrityOk !== false,
    coverageRegime,
    finalCitations,
    requiredTrailRefs: (input.trailCitedRuleRefs ?? input.requiredChecks).filter(
      (r) => r !== '500.1',
    ),
    availableTextRefs: input.injectedRuleRefs ?? [],
    omittedPinRefs: input.omittedPinRefs ?? [],
    generation: {
      status: generationFailed ? 'failed' : 'completed',
      finishReason,
      generatedTokens: null,
      latencyMs: generationLatencyMs,
    },
    finalAnswerSource:
      answerSource === 'markdown_fallback'
        ? 'markdown_fallback'
        : 'markdown_stream',
  });

  return {
    assistantMessage,
    markdown: canonical,
    thinking: '',
    payload,
    citations: finalCitations,
    citationWarning,
    coverageRegime,
    insufficientReason,
    degraded,
    degradedReason,
    answerSource,
    finishReason,
    processingResult,
    integrityOk,
    narrativeStepCount: bundle?.steps.length ?? null,
    rewritten,
    generatedChars,
    generationLatencyMs,
  };
}

