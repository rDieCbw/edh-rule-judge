export type AmbiguityAnalysis = {
  needsClarify: boolean;
  /** Canonical clarifying questions in English — localized by the LLM. */
  questions: string[];
  /** Canonical assumptions in English — localized/restated by the LLM. */
  assumptions: string[];
};

/** Build ambiguity view from structured LLM classify fields (no lexical heuristics). */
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
