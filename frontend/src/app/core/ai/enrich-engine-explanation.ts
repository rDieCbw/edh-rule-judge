import type { ChatMessage } from '../../shared';
import {
  AnswerParseError,
  explanationJsonSchema,
  parseExplanationOutput,
  renderJudgeAnswerMarkdown,
  type JudgeAnswerPayload,
} from '../judge';
import {
  buildProcessingResult,
  citationWarningFromFinalList,
  composeAnswerFromChronologyAndGloss,
  finalizeAuthoritativeCitations,
  missingInfoNoteForCitationWarning,
  renderChronology,
  validateExplanationAgainstTrail,
  type FinalAnswerSource,
  type NarrativeBundle,
  type ProcessingResult,
} from '../engine';
import type {
  AuditorScope,
  CoverageRegime,
  DegradedReason,
  InsufficientReason,
} from '../rag';
import type { ResolveOutcome } from '../game-state';
import { extractThinkBlocks } from './answer-postprocess';
import type { LocalAiRuntimePort } from './contracts';

/** Hard cap for optional engine enrichment (and non-engine answers until measured). */
export const EXPLANATION_MAX_TOKENS = 256;

export type EnrichEngineExplanationResult = {
  assistantMessage: string;
  markdown: string;
  payload: JudgeAnswerPayload;
  citations: string[];
  citationWarning: string | null;
  coverageRegime: CoverageRegime;
  insufficientReason?: InsufficientReason;
  degraded: boolean;
  degradedReason: DegradedReason | null;
  answerSource: 'llm_enrichment' | 'deterministic_narrative' | 'deterministic_fallback';
  finishReason: string | null;
  processingResult: ProcessingResult;
  integrityOk: boolean;
  narrativeStepCount: number;
  rewritten: boolean;
  generatedChars: number;
  generationLatencyMs: number;
};

export function buildDeterministicEnginePayload(input: {
  bundle: NarrativeBundle;
  languageCode?: string;
  hypothesisConditional?: boolean;
  hypothesisAssumptions?: string[];
  /** Ambiguity / GameState assumptions shown in ## Assumptions. */
  assumptions?: string[];
  trailCitedRuleRefs?: string[];
  injectedRuleRefs?: string[];
  omittedPinRefs?: string[];
  scope: AuditorScope;
}): {
  payload: JudgeAnswerPayload;
  markdown: string;
  citations: string[];
  citationWarning: string | null;
} {
  const chronology = renderChronology(input.bundle, input.languageCode);
  const citations = finalizeAuthoritativeCitations({
    trailCitedRuleRefs: (input.trailCitedRuleRefs ?? []).filter(
      (r) => r !== '500.1',
    ),
    llmCitations: [],
    injectedRuleRefs: input.injectedRuleRefs ?? [],
    omittedPinRefs: input.omittedPinRefs ?? [],
  });
  const citationWarning = citationWarningFromFinalList(citations, {
    scope: input.scope,
    requiredTrailRefs: (input.trailCitedRuleRefs ?? []).filter(
      (r) => r !== '500.1',
    ),
  });
  const verdict = input.hypothesisConditional ? 'Conditional' : 'Confirmed';
  const assumptions = uniqueAssumptionLines([
    ...(input.assumptions ?? []),
    ...(input.hypothesisAssumptions ?? []),
  ]);
  const missingInfo: string[] = [];
  const warnNote = missingInfoNoteForCitationWarning(citationWarning);
  if (warnNote) {
    missingInfo.push(warnNote);
  }
  const payload: JudgeAnswerPayload = {
    verdict,
    assumptions,
    answer: chronology,
    citations,
    missingInfo,
  };
  return {
    payload,
    markdown: renderJudgeAnswerMarkdown(payload),
    citations,
    citationWarning,
  };
}

function uniqueAssumptionLines(lines: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const line of lines) {
    const t = line.trim();
    if (!t || seen.has(t)) {
      continue;
    }
    seen.add(t);
    out.push(t);
  }
  return out;
}

/**
 * Optional non-stream JSON enrichment after deterministic chronology is shown.
 * On any failure/length/integrity miss, discard gloss and keep chronology.
 */
export async function enrichEngineExplanation(input: {
  runtime: LocalAiRuntimePort;
  messages: ChatMessage[];
  bundle: NarrativeBundle;
  languageCode?: string;
  hypothesisConditional?: boolean;
  hypothesisAssumptions?: string[];
  assumptions?: string[];
  trailCitedRuleRefs?: string[];
  injectedRuleRefs?: string[];
  omittedPinRefs?: string[];
  scope: AuditorScope;
  coverageRegime: CoverageRegime;
  insufficientReason?: InsufficientReason;
  resolutionStatus?: ResolveOutcome | null;
  trailValidationOk?: boolean;
  isCancelled?: () => boolean;
}): Promise<EnrichEngineExplanationResult> {
  const early = buildDeterministicEnginePayload(input);
  const coverageRegime = input.coverageRegime;
  const insufficientReason = input.insufficientReason;
  let degraded = Boolean(early.citationWarning);
  let degradedReason: DegradedReason | null = early.citationWarning
    ? 'citation_warning'
    : null;

  const baseProcessing = (args: {
    explanationStatus: ProcessingResult['explanation']['status'];
    integrityOk: boolean;
    generation: ProcessingResult['generation'];
    finalAnswerSource: FinalAnswerSource;
    citations: string[];
  }): ProcessingResult =>
    buildProcessingResult({
      resolutionStatus:
        input.resolutionStatus ??
        (input.bundle.outcome === 'answered' ? 'answered' : 'no_resolution'),
      trailValidationOk: input.trailValidationOk !== false,
      explanationStatus: args.explanationStatus,
      integrityOk: args.integrityOk,
      coverageRegime,
      finalCitations: args.citations,
      requiredTrailRefs: (input.trailCitedRuleRefs ?? []).filter(
        (r) => r !== '500.1',
      ),
      availableTextRefs: input.injectedRuleRefs ?? [],
      omittedPinRefs: input.omittedPinRefs ?? [],
      generation: args.generation,
      finalAnswerSource: args.finalAnswerSource,
    });

  if (input.isCancelled?.()) {
    return {
      assistantMessage: early.markdown,
      markdown: early.markdown,
      payload: early.payload,
      citations: early.citations,
      citationWarning: early.citationWarning,
      coverageRegime,
      insufficientReason,
      degraded,
      degradedReason,
      answerSource: 'deterministic_narrative',
      finishReason: null,
      processingResult: baseProcessing({
        explanationStatus: 'skipped',
        integrityOk: true,
        generation: {
          status: 'skipped',
          finishReason: null,
          generatedTokens: null,
          latencyMs: 0,
        },
        finalAnswerSource: 'deterministic_narrative',
        citations: early.citations,
      }),
      integrityOk: true,
      narrativeStepCount: input.bundle.steps.length,
      rewritten: false,
      generatedChars: 0,
      generationLatencyMs: 0,
    };
  }

  const genStarted = performance.now();
  let raw = '';
  let finishReason: string | null = null;
  let generationStatus: ProcessingResult['generation']['status'] = 'completed';

  try {
    for await (const event of input.runtime.generate({
      messages: input.messages,
      stream: false,
      temperature: 0,
      maxTokens: EXPLANATION_MAX_TOKENS,
      responseFormat: {
        type: 'json_object',
        schema: explanationJsonSchema(),
      },
    })) {
      if (input.isCancelled?.()) {
        break;
      }
      if (event.type === 'token') {
        raw += event.text;
      }
      if (event.type === 'done') {
        finishReason = event.finishReason ?? null;
      }
    }
  } catch {
    generationStatus = 'failed';
    raw = '';
  }

  const generationLatencyMs = Math.round(performance.now() - genStarted);
  const generatedChars = raw.length;
  // Discard accidental thinking wrappers if the model emits them anyway.
  raw = extractThinkBlocks(raw).remainder || raw;

  const truncated = finishReason === 'length';
  if (truncated || !raw.trim()) {
    generationStatus = 'failed';
    if (truncated) {
      degraded = true;
      degradedReason = degradedReason ?? 'generation_truncated';
    }
    return {
      assistantMessage: early.markdown,
      markdown: early.markdown,
      payload: early.payload,
      citations: early.citations,
      citationWarning: early.citationWarning,
      coverageRegime,
      insufficientReason,
      degraded: true,
      degradedReason: degradedReason ?? 'parse_failure',
      answerSource: 'deterministic_fallback',
      finishReason,
      processingResult: baseProcessing({
        explanationStatus: 'failed',
        integrityOk: true,
        generation: {
          status: generationStatus,
          finishReason,
          generatedTokens: null,
          latencyMs: generationLatencyMs,
        },
        finalAnswerSource: 'deterministic_fallback',
        citations: early.citations,
      }),
      integrityOk: true,
      narrativeStepCount: input.bundle.steps.length,
      rewritten: false,
      generatedChars,
      generationLatencyMs,
    };
  }

  let explanationText: string;
  let llmCitations: string[];
  let limitations: string[];
  try {
    const parsed = parseExplanationOutput(raw);
    explanationText = parsed.explanation;
    llmCitations = parsed.citations;
    limitations = parsed.limitations;
  } catch (err) {
    if (!(err instanceof AnswerParseError)) {
      throw err;
    }
    return {
      assistantMessage: early.markdown,
      markdown: early.markdown,
      payload: early.payload,
      citations: early.citations,
      citationWarning: early.citationWarning,
      coverageRegime,
      insufficientReason,
      degraded: true,
      degradedReason: 'parse_failure',
      answerSource: 'deterministic_fallback',
      finishReason,
      processingResult: baseProcessing({
        explanationStatus: 'failed',
        integrityOk: true,
        generation: {
          status: 'failed',
          finishReason,
          generatedTokens: null,
          latencyMs: generationLatencyMs,
        },
        finalAnswerSource: 'deterministic_fallback',
        citations: early.citations,
      }),
      integrityOk: true,
      narrativeStepCount: input.bundle.steps.length,
      rewritten: false,
      generatedChars,
      generationLatencyMs,
    };
  }

  const chronologyText = renderChronology(input.bundle, input.languageCode);
  const integrity = validateExplanationAgainstTrail({
    bundle: input.bundle,
    finalObjects: input.bundle.finalObjects,
    chronologyText,
    glossText: explanationText,
  });

  const composed = composeAnswerFromChronologyAndGloss({
    bundle: input.bundle,
    gloss: explanationText,
    languageCode: input.languageCode,
    integrity,
    chronologyOnly: !integrity.ok,
    verdict: early.payload.verdict,
    assumptions: early.payload.assumptions,
    citations: llmCitations,
    missingInfo: limitations,
    limits: limitations.length ? limitations.join(' ') : undefined,
  });

  const finalCitations = finalizeAuthoritativeCitations({
    trailCitedRuleRefs: (input.trailCitedRuleRefs ?? []).filter(
      (r) => r !== '500.1',
    ),
    llmCitations,
    injectedRuleRefs: input.injectedRuleRefs ?? [],
    omittedPinRefs: input.omittedPinRefs ?? [],
  });

  const citationWarning = citationWarningFromFinalList(finalCitations, {
    scope: input.scope,
    requiredTrailRefs: (input.trailCitedRuleRefs ?? []).filter(
      (r) => r !== '500.1',
    ),
  });

  let payload = { ...composed.payload, citations: finalCitations };
  if (citationWarning) {
    degraded = true;
    degradedReason = degradedReason ?? 'citation_warning';
    const note = missingInfoNoteForCitationWarning(citationWarning);
    if (note && !payload.missingInfo.includes(note)) {
      payload = {
        ...payload,
        missingInfo: [...payload.missingInfo, note],
      };
    }
  }
  if (!integrity.ok) {
    degraded = true;
    degradedReason = degradedReason ?? 'citation_warning';
  }

  const markdown = renderJudgeAnswerMarkdown(payload);
  const finalAnswerSource: FinalAnswerSource = integrity.ok
    ? 'llm_enrichment'
    : 'deterministic_fallback';
  let explanationStatus = composed.processingExplanationStatus;
  if (citationWarning && explanationStatus === 'complete') {
    explanationStatus = 'partial';
  }

  return {
    assistantMessage: markdown,
    markdown,
    payload,
    citations: finalCitations,
    citationWarning,
    coverageRegime,
    insufficientReason,
    degraded,
    degradedReason,
    answerSource: finalAnswerSource === 'llm_enrichment'
      ? 'llm_enrichment'
      : 'deterministic_fallback',
    finishReason,
    processingResult: baseProcessing({
      explanationStatus,
      integrityOk: integrity.ok,
      generation: {
        status: 'completed',
        finishReason,
        generatedTokens: null,
        latencyMs: generationLatencyMs,
      },
      finalAnswerSource,
      citations: finalCitations,
    }),
    integrityOk: integrity.ok,
    narrativeStepCount: input.bundle.steps.length,
    rewritten: markdown.trim() !== chronologyText.trim(),
    generatedChars,
    generationLatencyMs,
  };
}
