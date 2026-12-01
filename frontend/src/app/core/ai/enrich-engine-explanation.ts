import type { ChatMessage } from '../../shared';
import {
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
import type { LocalAiRuntimePort, TurnEvent } from './contracts';

/**
 * Hard cap for optional engine enrichment (and non-engine answers until measured).
 * Qwen often spends many tokens in think-tags before prose; 256 cut mid-think and
 * wiped the UI Thinking panel when finalText fell back to chronology-only.
 */
export const EXPLANATION_MAX_TOKENS = 768;

/** Keep streamed CoT visible after done.finalText replaces the bubble. */
function wrapPreservedThinking(raw: string): string {
  const thinking = extractThinkBlocks(raw).thinking.trim();
  if (!thinking) {
    return '';
  }
  return `<think>\n${thinking}\n</think>\n\n`;
}

export type EnrichEngineExplanationResult = {
  assistantMessage: string;
  markdown: string;
  /** Exact model stream — use as live/persisted bubble on successful enrich. */
  streamedRaw: string;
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
 * Optional streamed prose enrichment after deterministic chronology is shown.
 * Yields token events for the UI; on failure/length/integrity miss, discard gloss.
 */
export async function* enrichEngineExplanation(input: {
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
}): AsyncGenerator<TurnEvent, EnrichEngineExplanationResult> {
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
      streamedRaw: '',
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

  // Stream enrich tokens; chronology SoT is applied only on fallback finalText.
  try {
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
        raw += event.text;
        yield { type: 'token', text: event.text };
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
  const thinkExtract = extractThinkBlocks(raw);
  const thinkPrefix = wrapPreservedThinking(raw);
  // Gloss = non-think remainder (prompt asks for prose; model may still emit CoT).
  const explanationText = (thinkExtract.remainder || '').trim();
  const truncated = finishReason === 'length';

  if (!explanationText) {
    // Think-only / empty gloss — keep CoT in finalText so Thinking does not vanish.
    generationStatus = 'failed';
    if (truncated) {
      degraded = true;
      degradedReason = degradedReason ?? 'generation_truncated';
    }
    const markdown = `${thinkPrefix}${early.markdown}`;
    return {
      assistantMessage: markdown,
      markdown,
      streamedRaw: raw,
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

  if (truncated) {
    degraded = true;
    degradedReason = degradedReason ?? 'generation_truncated';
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
    citations: [],
    missingInfo: [...early.payload.missingInfo],
  });

  const finalCitations = finalizeAuthoritativeCitations({
    trailCitedRuleRefs: (input.trailCitedRuleRefs ?? []).filter(
      (r) => r !== '500.1',
    ),
    llmCitations: [],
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

  const bodyMarkdown = renderJudgeAnswerMarkdown(payload);
  const structuredMarkdown = `${thinkPrefix}${bodyMarkdown}`;
  const finalAnswerSource: FinalAnswerSource = integrity.ok
    ? 'llm_enrichment'
    : 'deterministic_fallback';
  let explanationStatus = composed.processingExplanationStatus;
  if (citationWarning && explanationStatus === 'complete') {
    explanationStatus = 'partial';
  }
  if (truncated && explanationStatus === 'complete') {
    explanationStatus = 'partial';
  }

  // Successful enrich: keep the exact streamed buffer as the bubble text so
  // done.finalText does not rewrite/replace Thinking the user already read.
  // Integrity miss: fall back to think + deterministic chronology.
  const assistantMessage = integrity.ok ? raw : structuredMarkdown;

  return {
    assistantMessage,
    markdown: assistantMessage,
    streamedRaw: raw,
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
        status: truncated ? 'failed' : 'completed',
        finishReason,
        generatedTokens: null,
        latencyMs: generationLatencyMs,
      },
      finalAnswerSource,
      citations: finalCitations,
    }),
    integrityOk: integrity.ok,
    narrativeStepCount: input.bundle.steps.length,
    rewritten: !integrity.ok
      ? false
      : bodyMarkdown.trim() !== chronologyText.trim(),
    generatedChars,
    generationLatencyMs,
  };
}
