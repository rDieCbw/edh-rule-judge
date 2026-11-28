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
    const base: AmbiguityAnalysis = {
      needsClarify: flagged && (questions.length > 0 || missingSlots.length > 0),
      questions,
      assumptions,
      missingSlots,
    };
    return rejectImpossibleCombatRoleAssumptions(base);
  } catch {
    return {
      needsClarify: false,
      questions: [],
      assumptions: [],
      missingSlots: [],
    };
  }
}

/**
 * Deterministic guard: assumptions must not claim a creature is both
 * attacking and blocking/defending. Forces clarify slots instead.
 */
export function rejectImpossibleCombatRoleAssumptions(
  analysis: AmbiguityAnalysis,
): AmbiguityAnalysis {
  const impossible = analysis.assumptions.some((a) =>
    isImpossibleAttackBlockAssumption(a),
  );
  if (!impossible) {
    return analysis;
  }
  const missingSlots = uniqueSlots([
    ...(analysis.missingSlots ?? []),
    'attacker_identity',
    'blocker_identity',
  ]);
  const questions = [...analysis.questions];
  if (questions.length === 0) {
    questions.push(
      'Which creature is attacking, and which is blocking?',
    );
  }
  const assumptions = analysis.assumptions.filter(
    (a) => !isImpossibleAttackBlockAssumption(a),
  );
  return {
    needsClarify: true,
    questions,
    assumptions,
    missingSlots,
  };
}

function isImpossibleAttackBlockAssumption(text: string): boolean {
  const t = text.toLowerCase();
  const attack = /\battack(?:ing|ers?)?\b/.test(t);
  const block =
    /\bblock(?:ing|ers?)?\b/.test(t) || /\bdefend(?:ing|ers?)?\b/.test(t);
  if (!(attack && block)) {
    return false;
  }
  // "both attacking and defending/blocking" (or reverse) for the same parties.
  return (
    /\bboth\b/.test(t) ||
    (/\band\b/.test(t) &&
      /\b(are|is|being)\b/.test(t) &&
      !/\bvs\b|\bversus\b|\bagainst\b/.test(t))
  );
}

function uniqueSlots(slots: string[]): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const s of slots) {
    const key = s.trim().toLowerCase();
    if (!key || seen.has(key)) {
      continue;
    }
    seen.add(key);
    out.push(s.trim());
  }
  return out;
}
