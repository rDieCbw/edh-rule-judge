import type { CoverageRegime } from '../../rag/rules-auditor';
import type { ResolveOutcome } from '../../game-state/game-state.types';
import type { JudgeAnswerPayload } from '../../judge/answer-schema';
import { renderChronology } from './chronology-render';
import type {
  IntegrityValidation,
  NarrativeBundle,
  ProcessingResult,
} from './types';

export type ComposeAnswerInput = {
  bundle: NarrativeBundle;
  gloss: string;
  languageCode?: string;
  integrity: IntegrityValidation;
  /** When integrity failed after retries — drop gloss. */
  chronologyOnly?: boolean;
  verdict: JudgeAnswerPayload['verdict'];
  assumptions: string[];
  citations: string[];
  missingInfo: string[];
  limits?: string;
};

export type ComposeAnswerResult = {
  payload: JudgeAnswerPayload;
  chronologyMarkdown: string;
  processingExplanationStatus: ProcessingResult['explanation']['status'];
};

/** Join deterministic chronology with optional LLM gloss into JudgeAnswerPayload.answer. */
export function composeAnswerFromChronologyAndGloss(
  input: ComposeAnswerInput,
): ComposeAnswerResult {
  const chronologyMarkdown = renderChronology(
    input.bundle,
    input.languageCode,
  );
  const gloss = input.gloss.trim();
  const chronologyOnly = input.chronologyOnly === true || !input.integrity.ok;
  const missingInfo = [...input.missingInfo];
  let explanationStatus: ProcessingResult['explanation']['status'] = 'complete';

  if (!input.integrity.ok) {
    explanationStatus = 'failed';
    const note = `Explanation integrity failed: ${input.integrity.violations
      .map((v) => v.code)
      .join(', ')}. Showing authoritative chronology only.`;
    if (!missingInfo.includes(note)) {
      missingInfo.push(note);
    }
  } else if (!gloss) {
    explanationStatus = 'partial';
  }

  const answer = chronologyOnly
    ? chronologyMarkdown
    : `${chronologyMarkdown}\n\n${gloss}`;

  return {
    chronologyMarkdown,
    processingExplanationStatus: explanationStatus,
    payload: {
      verdict: input.verdict,
      assumptions: input.assumptions,
      answer,
      citations: input.citations,
      missingInfo,
      limits: input.limits,
    },
  };
}

export type BuildProcessingResultInput = {
  resolutionStatus: ResolveOutcome;
  trailValidationOk: boolean;
  explanationStatus: ProcessingResult['explanation']['status'];
  integrityOk?: boolean;
  coverageRegime: CoverageRegime;
  finalCitations: string[];
  requiredTrailRefs: string[];
  availableTextRefs: string[];
  omittedPinRefs: string[];
  generation?: ProcessingResult['generation'];
  finalAnswerSource?: ProcessingResult['output']['finalAnswerSource'];
};

function normRef(r: string): string {
  return r.replace(/^CR\s+/i, '').trim().toLowerCase();
}

/** Finalize citation list: trail ∩ available − omitted pins. */
export function finalizeAuthoritativeCitations(input: {
  trailCitedRuleRefs: string[];
  llmCitations: string[];
  injectedRuleRefs: string[];
  omittedPinRefs: string[];
}): string[] {
  const omitted = new Set(input.omittedPinRefs.map(normRef));
  const available = new Set(
    input.injectedRuleRefs
      .map(normRef)
      .filter((r) => r && !omitted.has(r)),
  );
  const trail = input.trailCitedRuleRefs
    .map((r) => r.replace(/^CR\s+/i, '').trim())
    .filter((r) => available.has(normRef(r)));
  const llm = input.llmCitations
    .map((c) => c.replace(/^CR\s+/i, '').trim())
    .filter((r) => available.has(normRef(r)));
  const seen = new Set<string>();
  const out: string[] = [];
  for (const r of [...trail, ...llm]) {
    const key = normRef(r);
    if (!key || seen.has(key)) {
      continue;
    }
    seen.add(key);
    out.push(r.startsWith('CR') ? r : `CR ${r}`);
  }
  return out;
}

export function buildProcessingResult(
  input: BuildProcessingResultInput,
): ProcessingResult {
  const finalKeys = new Set(input.finalCitations.map(normRef));
  const available = new Set(
    input.availableTextRefs
      .map(normRef)
      .filter((r) => !input.omittedPinRefs.map(normRef).includes(r)),
  );
  const requiredAvailable = input.requiredTrailRefs
    .map((r) => r.replace(/^CR\s+/i, '').trim())
    .filter((r) => available.has(normRef(r)));
  const missing = requiredAvailable.filter((r) => !finalKeys.has(normRef(r)));

  let citationStatus: ProcessingResult['explanation']['citationStatus'] =
    'complete';
  if (input.finalCitations.length === 0) {
    citationStatus = 'missing';
  } else if (missing.length > 0 || input.coverageRegime !== 'guaranteed') {
    citationStatus = 'partial';
  }

  let explanationStatus = input.explanationStatus;
  if (
    explanationStatus === 'complete' &&
    (citationStatus !== 'complete' || input.coverageRegime !== 'guaranteed')
  ) {
    explanationStatus = 'partial';
  }

  const integrityOk =
    input.integrityOk !== undefined
      ? input.integrityOk
      : explanationStatus !== 'failed';

  return {
    resolution: {
      status: input.resolutionStatus,
      trailValidation: input.trailValidationOk ? 'valid' : 'invalid',
    },
    generation: input.generation ?? {
      status: 'skipped',
      finishReason: null,
      generatedTokens: null,
      latencyMs: 0,
    },
    explanation: {
      status: explanationStatus,
      integrityOk,
      citationStatus,
      missingRuleRefs: missing.map((r) => (r.startsWith('CR') ? r : `CR ${r}`)),
    },
    output: {
      finalAnswerSource: input.finalAnswerSource ?? 'markdown_stream',
    },
  };
}

/** Recompute citation warning from the final citation list. */
export function citationWarningFromFinalList(
  citations: string[],
  opts: { scope: 'local' | 'global'; requiredTrailRefs: string[] },
): string | null {
  if (citations.length === 0 && opts.scope === 'local') {
    return 'no_citations_extracted';
  }
  const keys = new Set(citations.map(normRef));
  const missingRequired = opts.requiredTrailRefs.filter(
    (r) => !keys.has(normRef(r)),
  );
  if (missingRequired.length > 0) {
    return 'missing_requires_check_citations';
  }
  return null;
}
