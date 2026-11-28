export type AmbiguityAnalysis = {
  needsClarify: boolean;
  /** Canonical clarifying questions in English — localized by the LLM. */
  questions: string[];
  /** Canonical assumptions in English — localized/restated by the LLM. */
  assumptions: string[];
  missingSlots?: string[];
};

/** Build ambiguity view from structured LLM classify fields (fallback only). */
export function ambiguityFromClassify(input: {
  needsClarify: boolean;
  questions: string[];
  assumptions: string[];
}): AmbiguityAnalysis {
  return {
    needsClarify: input.needsClarify,
    questions: [...input.questions],
    assumptions: [...input.assumptions],
  };
}

/** Parse ambiguity JSON from the post-plan LLM check. */
export function parseAmbiguityVsPlanResult(raw: string): AmbiguityAnalysis {
  try {
    const trimmed = raw.trim();
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');
    const json =
      start >= 0 && end > start ? trimmed.slice(start, end + 1) : trimmed;
    const parsed = JSON.parse(json) as {
      needsClarify?: unknown;
      questions?: unknown;
      assumptions?: unknown;
      missingSlots?: unknown;
    };
    const questions = Array.isArray(parsed.questions)
      ? parsed.questions.filter((q): q is string => typeof q === 'string')
      : [];
    const assumptions = Array.isArray(parsed.assumptions)
      ? parsed.assumptions.filter((a): a is string => typeof a === 'string')
      : [];
    const missingSlots = Array.isArray(parsed.missingSlots)
      ? parsed.missingSlots.filter((s): s is string => typeof s === 'string')
      : [];
    const flagged = Boolean(parsed.needsClarify);
    return {
      needsClarify: flagged && (questions.length > 0 || missingSlots.length > 0),
      questions,
      assumptions,
      missingSlots,
    };
  } catch {
    return {
      needsClarify: false,
      questions: [],
      assumptions: [],
      missingSlots: [],
    };
  }
}
