import type { RulesGraphNode } from './rules-graph.types';

export type AuditorCoverage = 'complete' | 'gaps' | 'undecidable';

export type AuditorReason =
  | 'complete'
  | 'genuine_gap'
  | 'budget_pruned'
  | 'complexity_class';

export type AuditorResult = {
  coverage: AuditorCoverage;
  gaps: string[];
  round: number;
  decision: string;
  reason: AuditorReason;
  regime: 'local' | 'global';
};

/** CR families that together signal pathological/global interactions. */
const COMPLEXITY_PREFIXES = ['706.', '613.', '614.'] as const;

/**
 * Deterministic auditor: glossary seeds + first-level *rule* REFERENCES.
 * budgetHit alone never forces undecidable — it is budget_pruned when coverage holds.
 */
export function auditRuleCoverage(input: {
  ruleSet: RulesGraphNode[];
  glossaryRuleIds: string[];
  budgetHit: boolean;
  pruned?: boolean;
  round: number;
  unmappedKeywords?: string[];
}): AuditorResult {
  const present = new Set(input.ruleSet.map((n) => n.ruleRef.toLowerCase()));
  const gaps: string[] = [];

  for (const seed of input.glossaryRuleIds) {
    if (!seedCovered(seed, present, input.ruleSet)) {
      gaps.push(seed);
    }
  }

  // After a budget prune, only glossary seeds must remain covered — missing
  // REFERENCES were intentionally dropped by the expander.
  if (!(input.budgetHit || input.pruned)) {
    for (const node of input.ruleSet) {
      for (const ref of node.references) {
        // Section roots are not required to be fully expanded.
        if (/^\d{3}$/.test(ref.trim())) {
          continue;
        }
        if (!present.has(ref.toLowerCase())) {
          gaps.push(ref);
        }
      }
    }
  }

  const uniqueGaps = [...new Set(gaps.map((g) => g.trim()).filter(Boolean))];

  if (isComplexityClass(input.ruleSet, input.glossaryRuleIds)) {
    return {
      coverage: 'undecidable',
      gaps: uniqueGaps,
      round: input.round,
      decision: 'complexity_class — copy/layers/replacement interaction',
      reason: 'complexity_class',
      regime: 'global',
    };
  }

  if ((input.unmappedKeywords?.length ?? 0) > 0) {
    return {
      coverage: 'gaps',
      gaps: uniqueGaps,
      round: input.round,
      decision: `unmapped keywords: ${input.unmappedKeywords?.join(', ')}`,
      reason: 'genuine_gap',
      regime: 'local',
    };
  }

  if (uniqueGaps.length > 0) {
    return {
      coverage: 'gaps',
      gaps: uniqueGaps,
      round: input.round,
      decision: `missing first-level rule refs or seeds: ${uniqueGaps.slice(0, 12).join(', ')}`,
      reason: 'genuine_gap',
      regime: 'local',
    };
  }

  if (input.budgetHit || input.pruned) {
    return {
      coverage: 'complete',
      gaps: [],
      round: input.round,
      decision: 'seeds covered after budget prune',
      reason: 'budget_pruned',
      regime: 'local',
    };
  }

  return {
    coverage: 'complete',
    gaps: [],
    round: input.round,
    decision: 'all glossary seeds and first-level rule REFERENCES covered',
    reason: 'complete',
    regime: 'local',
  };
}

function isComplexityClass(
  ruleSet: RulesGraphNode[],
  glossaryRuleIds: string[],
): boolean {
  const refs = [
    ...glossaryRuleIds,
    ...ruleSet.map((n) => n.ruleRef),
  ].map((r) => r.toLowerCase());
  const hit = COMPLEXITY_PREFIXES.filter((prefix) =>
    refs.some((r) => r === prefix.slice(0, -1) || r.startsWith(prefix)),
  );
  // Require at least two distinct pathological families in the same turn.
  return hit.length >= 2;
}

function seedCovered(
  seed: string,
  present: Set<string>,
  ruleSet: RulesGraphNode[],
): boolean {
  const key = seed.trim().toLowerCase();
  if (!key) {
    return true;
  }
  if (present.has(key)) {
    return true;
  }
  return ruleSet.some((n) => {
    const ref = n.ruleRef.toLowerCase();
    if (!ref.startsWith(key) || ref.length <= key.length) {
      return false;
    }
    const next = ref.charAt(key.length);
    return next === '.' || /[a-z]/i.test(next);
  });
}
