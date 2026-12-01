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

export type AssumptionReconcileResult = {
  assumptions: string[];
  /** Ability phrase substitutions applied (lowercase). */
  replaced: Array<{ from: string; to: string }>;
};

/**
 * Align classify/ambiguity assumptions with glossary-grounded keyword abilities.
 * Replaces lexicon mentions that are not grounded with missing grounded canonicals
 * (e.g. invented "haste" → turn-grounded "first strike"). No domain routing table:
 * grounded list comes from this turn's glossary; lexicon from get_catalog.
 */
export function reconcileAssumptionsWithGroundedKeywords(
  assumptions: string[],
  input: {
    groundedCanonicals: string[];
    abilityLexicon: string[];
  },
): AssumptionReconcileResult {
  const grounded = uniqueLower(input.groundedCanonicals);
  if (grounded.length === 0) {
    return { assumptions: [...assumptions], replaced: [] };
  }
  const groundedSet = new Set(grounded);
  const lexicon = uniqueLower(input.abilityLexicon).sort(
    (a, b) => b.length - a.length,
  );
  if (lexicon.length === 0) {
    return { assumptions: [...assumptions], replaced: [] };
  }

  const replaced: Array<{ from: string; to: string }> = [];
  const out: string[] = [];

  for (const raw of assumptions) {
    let text = raw;
    const mentions = findLexiconMentions(text, lexicon);
    const mentionedSet = new Set(mentions.map((m) => m.phrase));
    const ungrounded = mentions
      .filter((m) => !groundedSet.has(m.phrase))
      .map((m) => m.phrase);
    // Unique ungrounded in appearance order.
    const ungroundedUnique: string[] = [];
    for (const p of ungrounded) {
      if (!ungroundedUnique.includes(p)) {
        ungroundedUnique.push(p);
      }
    }
    const missingGrounded = grounded.filter((g) => !mentionedSet.has(g));

    let missingIdx = 0;
    for (const bad of ungroundedUnique) {
      if (missingIdx < missingGrounded.length) {
        const good = missingGrounded[missingIdx]!;
        missingIdx += 1;
        text = replaceAbilityPhrase(text, bad, good);
        replaced.push({ from: bad, to: good });
      } else {
        text = replaceAbilityPhrase(text, bad, '');
        replaced.push({ from: bad, to: '' });
      }
    }

    const cleaned = text.replace(/\s{2,}/g, ' ').replace(/\s+([,.;:])/g, '$1').trim();
    if (cleaned.length > 0) {
      out.push(cleaned);
    }
  }

  return { assumptions: out, replaced };
}

/** Pull keyword-abilities names from get_catalog research payloads. */
export function extractKeywordAbilityLexiconFromResearch(
  researchResults: Array<{
    name: string;
    args: Record<string, unknown>;
    ok: boolean;
    result?: unknown;
  }>,
): string[] {
  const out: string[] = [];
  for (const r of researchResults) {
    if (r.name !== 'get_catalog' || !r.ok) {
      continue;
    }
    const rawName = r.args['name'];
    const catalogName =
      typeof rawName === 'string' ? rawName.trim().replace(/_/g, '-') : '';
    if (catalogName !== 'keyword-abilities') {
      continue;
    }
    const data =
      r.result && typeof r.result === 'object'
        ? (r.result as { data?: unknown }).data
        : undefined;
    if (!Array.isArray(data)) {
      continue;
    }
    for (const item of data) {
      if (typeof item === 'string' && item.trim()) {
        out.push(item.trim());
      }
    }
  }
  return uniqueLower(out);
}

function uniqueLower(values: string[]): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const v of values) {
    const key = v.trim().toLowerCase();
    if (!key || seen.has(key)) {
      continue;
    }
    seen.add(key);
    out.push(key);
  }
  return out;
}

function findLexiconMentions(
  text: string,
  lexiconSortedLongestFirst: string[],
): Array<{ phrase: string; index: number }> {
  const lower = text.toLowerCase();
  const occupied: boolean[] = Array.from({ length: lower.length }, () => false);
  const hits: Array<{ phrase: string; index: number }> = [];
  for (const phrase of lexiconSortedLongestFirst) {
    if (!phrase) {
      continue;
    }
    const re = abilityPhraseRegex(phrase);
    let m: RegExpExecArray | null;
    const flags = re.flags.includes('g') ? re.flags : `${re.flags}g`;
    const global = new RegExp(re.source, flags);
    while ((m = global.exec(lower)) !== null) {
      const start = m.index;
      const end = start + m[0].length;
      let overlap = false;
      for (let i = start; i < end; i += 1) {
        if (occupied[i]) {
          overlap = true;
          break;
        }
      }
      if (overlap) {
        continue;
      }
      for (let i = start; i < end; i += 1) {
        occupied[i] = true;
      }
      hits.push({ phrase, index: start });
    }
  }
  hits.sort((a, b) => a.index - b.index);
  return hits;
}

function abilityPhraseRegex(phrase: string): RegExp {
  const escaped = phrase
    .trim()
    .toLowerCase()
    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    .replace(/\s+/g, '\\s+');
  return new RegExp(`\\b${escaped}\\b`, 'i');
}

function replaceAbilityPhrase(
  text: string,
  fromPhrase: string,
  toPhrase: string,
): string {
  const re = new RegExp(abilityPhraseRegex(fromPhrase).source, 'gi');
  if (!toPhrase) {
    return text.replace(re, '').replace(/\s{2,}/g, ' ');
  }
  // Preserve first-letter casing of the match when replacement is lowercase canonical.
  return text.replace(re, (match) => {
    if (match[0] && match[0] === match[0].toUpperCase()) {
      return toPhrase.charAt(0).toUpperCase() + toPhrase.slice(1);
    }
    return toPhrase;
  });
}
