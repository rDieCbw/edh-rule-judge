import type { QuestionKind } from '../ai/contracts';
import {
  buildHintTokenSet,
  classifyGranularity,
  collectRequiresCheckTargets,
  scoreNodesForAuditorPrune,
  wouldFollowEdge,
} from './graph-expand';
import type {
  DroppedRef,
  GraphExpandHints,
  RuleReachKind,
  RulesGraphDocument,
  RulesGraphNode,
} from './rules-graph.types';
import { DEFAULT_AUDITOR_MAX_RELEVANT_RULES } from './rules-graph.types';

export type { QuestionKind };

export type AuditorCoverage = 'complete' | 'gaps' | 'undecidable';

export type AuditorReason =
  | 'complete'
  | 'genuine_gap'
  | 'complexity_class';

/** Complexity / budget scope (former auditor.regime). */
export type AuditorScope = 'local' | 'global';

/**
 * Catalog honesty / decidability ceiling for the turn.
 * Derived from graph edges + closure + complexity_class — never from domain labels.
 */
export type CoverageRegime = 'guaranteed' | 'best_effort' | 'insufficient';

/** Why coverage is insufficient (catalog/pathology only — never parse). */
export type InsufficientReason = 'pathological_state';

/**
 * Why the answer was degraded without changing coverageRegime.
 * Parse/citation failures must not rewrite guaranteed → insufficient.
 */
export type DegradedReason =
  | 'parse_failure'
  | 'citation_warning'
  | 'unsupported_game_effect'
  | 'generation_truncated';

/** Soft honesty cause when regime is best_effort (curation incomplete). */
export type CoverageCause = 'catalog_gap';

export type CatalogCoverage = {
  applicableRequiresChecks: string[];
  present: string[];
  missing: string[];
};

export type CoverageDerivation = {
  coverageRegime: CoverageRegime;
  insufficientReason?: InsufficientReason;
  coverageCause?: CoverageCause;
};

export type AuditorResult = {
  coverage: AuditorCoverage;
  gaps: string[];
  round: number;
  decision: string;
  reason: AuditorReason;
  /** Complexity scope (local finite vs global/undecidable). */
  scope: AuditorScope;
  /** Catalog honesty for the turn. */
  coverageRegime: CoverageRegime;
  catalogCoverage: CatalogCoverage;
  /** Present when coverageRegime === insufficient. */
  insufficientReason?: InsufficientReason;
  /** Present when coverageRegime === best_effort due to catalog incompleteness. */
  coverageCause?: CoverageCause;
};

export type AuditorPassResult = {
  audit: AuditorResult;
  finalRuleSet: RulesGraphNode[];
  auditorDroppedRefs: DroppedRef[];
  resurrectedRefs: string[];
  requiredChecks: string[];
};

/** CR families that together signal pathological/global interactions. */
const COMPLEXITY_PREFIXES = ['706.', '613.', '614.'] as const;

/**
 * Auditor: semantic prune + coverage.
 * Gaps ONLY from: missing glossary seed, missing REQUIRES_CHECK target,
 * or followable rule-granularity REFERENCES (never ref_needs_hint / phantoms).
 */
/**
 * Structural contrast refs from board/trail combat shape (not a domain keyword map).
 * When a blocked attacker has no current blockers, keep both 510.1b (unblocked→player)
 * and 510.1c (blocked, no current blockers→no assignment) for explanation contrast.
 */
export function structuralContrastKeepRefs(combat: {
  attackers?: Array<{
    wasBlocked?: boolean;
    currentBlockerIds?: string[];
  }>;
} | null | undefined): string[] {
  const attackers = combat?.attackers ?? [];
  const needsContrast = attackers.some(
    (a) =>
      a.wasBlocked === true && (a.currentBlockerIds?.length ?? 0) === 0,
  );
  return needsContrast ? ['510.1b', '510.1c'] : [];
}

export function auditRuleCoverage(input: {
  ruleSet: RulesGraphNode[];
  glossaryRuleIds: string[];
  /** @deprecated Ignored — expand no longer truncates. */
  budgetHit?: boolean;
  droppedRefs?: DroppedRef[];
  round: number;
  unmappedKeywords?: string[];
  graph?: RulesGraphDocument;
  hints?: GraphExpandHints;
  reachByRef?: Record<string, RuleReachKind>;
  maxRelevantRules?: number;
  /**
   * Refs that must survive relevance prune (trail/board structural contrast).
   * Example: 510.1b + 510.1c when wasBlocked && no current blockers.
   */
  structuralKeepRefs?: string[];
}): AuditorPassResult {
  const candidates = input.ruleSet;
  const mechanicalDropped = input.droppedRefs ?? [];
  const requiredChecks = input.graph
    ? collectRequiresCheckTargets(
        input.graph,
        candidates.map((n) => n.ruleRef),
      )
    : [];
  const requiredKeys = new Set(requiredChecks.map((r) => r.toLowerCase()));
  const structuralKeys = new Set(
    (input.structuralKeepRefs ?? []).map((r) => r.toLowerCase()),
  );

  // Sources of applicable REQUIRES_CHECK edges (e.g. 510.4) must survive prune.
  const checkSourceKeys = new Set<string>();
  if (input.graph) {
    const candidateKeysForSources = new Set(
      candidates.map((n) => n.ruleRef.toLowerCase()),
    );
    for (const edge of input.graph.edges) {
      if (edge.type !== 'REQUIRES_CHECK') {
        continue;
      }
      const fromKey = edge.from.toLowerCase();
      const toKey = edge.to.toLowerCase();
      if (
        candidateKeysForSources.has(fromKey) &&
        requiredKeys.has(toKey)
      ) {
        checkSourceKeys.add(fromKey);
      }
    }
  }

  const graphByRef = new Map<string, RulesGraphNode>();
  if (input.graph) {
    for (const n of input.graph.nodes) {
      graphByRef.set(n.ruleRef.toLowerCase(), n);
    }
  }
  const byRef = new Map(graphByRef);
  for (const n of candidates) {
    byRef.set(n.ruleRef.toLowerCase(), n);
  }

  const resurrectedRefs: string[] = [];
  const working: RulesGraphNode[] = [...candidates];
  const workingKeys = new Set(working.map((n) => n.ruleRef.toLowerCase()));

  for (const check of requiredChecks) {
    const key = check.toLowerCase();
    if (workingKeys.has(key)) {
      continue;
    }
    const node = byRef.get(key);
    if (node) {
      working.push(node);
      workingKeys.add(key);
      resurrectedRefs.push(node.ruleRef);
    }
  }

  for (const ref of structuralKeys) {
    if (workingKeys.has(ref)) {
      continue;
    }
    const node = byRef.get(ref);
    if (node) {
      working.push(node);
      workingKeys.add(ref);
      resurrectedRefs.push(node.ruleRef);
    }
  }

  const hintTokens = buildHintTokenSet(input.hints ?? {});
  const preferred = new Set(
    (input.hints?.preferredRuleRefs ?? []).map((r) => r.trim().toLowerCase()),
  );
  const maxRelevant =
    input.maxRelevantRules ?? DEFAULT_AUDITOR_MAX_RELEVANT_RULES;

  const scored = scoreNodesForAuditorPrune(
    working,
    input.glossaryRuleIds,
    hintTokens,
    preferred,
    input.reachByRef ?? {},
    requiredKeys,
  );

  const kept: RulesGraphNode[] = [];
  const keptKeys = new Set<string>();
  const auditorDroppedRefs: DroppedRef[] = [];

  for (const item of scored) {
    const key = item.node.ruleRef.toLowerCase();
    const mustKeep =
      requiredKeys.has(key) ||
      checkSourceKeys.has(key) ||
      structuralKeys.has(key) ||
      input.glossaryRuleIds.some((s) => s.toLowerCase() === key);
    if (kept.length >= maxRelevant && !mustKeep) {
      auditorDroppedRefs.push({ ref: item.node.ruleRef, reason: 'relevance' });
      continue;
    }
    if (keptKeys.has(key)) {
      continue;
    }
    kept.push(item.node);
    keptKeys.add(key);
  }

  for (const check of requiredChecks) {
    const key = check.toLowerCase();
    if (keptKeys.has(key)) {
      continue;
    }
    const node = byRef.get(key);
    if (!node) {
      continue;
    }
    kept.push(node);
    keptKeys.add(key);
    if (!resurrectedRefs.some((r) => r.toLowerCase() === key)) {
      resurrectedRefs.push(node.ruleRef);
    }
  }

  for (const ref of structuralKeys) {
    if (keptKeys.has(ref)) {
      continue;
    }
    const node = byRef.get(ref);
    if (!node) {
      continue;
    }
    kept.push(node);
    keptKeys.add(ref);
    if (!resurrectedRefs.some((r) => r.toLowerCase() === ref)) {
      resurrectedRefs.push(node.ruleRef);
    }
  }

  const gaps: string[] = [];

  // (1) Glossary seeds missing from final closure (child covers parent).
  for (const seed of input.glossaryRuleIds) {
    if (!refCoveredInSet(seed, keptKeys, kept)) {
      gaps.push(seed);
    }
  }

  // (2) REQUIRES_CHECK targets missing.
  for (const check of requiredChecks) {
    if (!refCoveredInSet(check, keptKeys, kept)) {
      gaps.push(check);
    }
  }
  for (const drop of mechanicalDropped) {
    if (
      requiredKeys.has(drop.ref.toLowerCase()) &&
      !refCoveredInSet(drop.ref, keptKeys, kept)
    ) {
      gaps.push(drop.ref);
    }
  }

  // (3) Followable rule-granularity REFERENCES only (never ref_needs_hint / phantoms).
  if (input.graph) {
    const candidateKeys = new Set(
      candidates.map((n) => n.ruleRef.toLowerCase()),
    );
    for (const edge of input.graph.edges) {
      if (edge.type !== 'REFERENCES') {
        continue;
      }
      const fromKey = edge.from.toLowerCase();
      if (!keptKeys.has(fromKey) && !candidateKeys.has(fromKey)) {
        continue;
      }
      const gran = edge.granularity ?? classifyGranularity(edge.to);
      if (gran === 'section') {
        continue;
      }
      // Phantom: target not a real node.
      if (!graphByRef.has(edge.to.toLowerCase())) {
        continue;
      }
      if (refCoveredInSet(edge.to, keptKeys, kept)) {
        continue;
      }
      const fromNode = byRef.get(fromKey);
      if (!fromNode) {
        continue;
      }
      const fromReach: RuleReachKind =
        input.reachByRef?.[fromNode.ruleRef] ??
        (candidateKeys.has(fromKey) ? 'seed' : 'ref_peripheral');
      const follow = wouldFollowEdge(
        edge,
        fromNode,
        byRef,
        fromReach,
        hintTokens,
        preferred,
        { ignoreVisited: true },
      );
      if (!follow.ok) {
        // Bug A: ref_needs_hint / section skip → not a gap.
        continue;
      }
      gaps.push(edge.to);
    }
  }

  const uniqueGaps = [...new Set(gaps.map((g) => g.trim()).filter(Boolean))];
  const catalogCoverage = buildCatalogCoverage(requiredChecks, kept);
  // Pathology proxy: closure hits multiple COMPLEXITY_PREFIXES (copy/layers/replacement).
  const pathological = isComplexityClass(kept, input.glossaryRuleIds);

  const derive = (gapsList: string[]) =>
    deriveCoverageRegime({
      gaps: gapsList,
      catalog: catalogCoverage,
      pathological,
    });

  if (pathological) {
    const derived = derive(uniqueGaps);
    return wrap(
      {
        coverage: 'undecidable',
        gaps: uniqueGaps,
        round: input.round,
        decision:
          'complexity_class — copy/layers/replacement interaction (pathology proxy)',
        reason: 'complexity_class',
        scope: 'global',
        coverageRegime: derived.coverageRegime,
        catalogCoverage,
        insufficientReason: derived.insufficientReason,
        coverageCause: derived.coverageCause,
      },
      kept,
      auditorDroppedRefs,
      resurrectedRefs,
      requiredChecks,
    );
  }

  if ((input.unmappedKeywords?.length ?? 0) > 0) {
    const derived = derive(uniqueGaps);
    return wrap(
      {
        coverage: 'gaps',
        gaps: uniqueGaps,
        round: input.round,
        decision: `unmapped keywords: ${input.unmappedKeywords?.join(', ')}`,
        reason: 'genuine_gap',
        scope: 'local',
        coverageRegime: derived.coverageRegime,
        catalogCoverage,
        insufficientReason: derived.insufficientReason,
        coverageCause: derived.coverageCause,
      },
      kept,
      auditorDroppedRefs,
      resurrectedRefs,
      requiredChecks,
    );
  }

  if (uniqueGaps.length > 0) {
    const derived = derive(uniqueGaps);
    return wrap(
      {
        coverage: 'gaps',
        gaps: uniqueGaps,
        round: input.round,
        decision: `missing seeds, followable refs, or REQUIRES_CHECK: ${uniqueGaps.slice(0, 12).join(', ')}`,
        reason: 'genuine_gap',
        scope: 'local',
        coverageRegime: derived.coverageRegime,
        catalogCoverage,
        insufficientReason: derived.insufficientReason,
        coverageCause: derived.coverageCause,
      },
      kept,
      auditorDroppedRefs,
      resurrectedRefs,
      requiredChecks,
    );
  }

  const derived = derive([]);
  return wrap(
    {
      coverage: 'complete',
      gaps: [],
      round: input.round,
      decision:
        'glossary seeds, followable REFERENCES, and REQUIRES_CHECK covered',
      reason: 'complete',
      scope: 'local',
      coverageRegime: derived.coverageRegime,
      catalogCoverage,
      insufficientReason: derived.insufficientReason,
      coverageCause: derived.coverageCause,
    },
    kept,
    auditorDroppedRefs,
    resurrectedRefs,
    requiredChecks,
  );
}

export function buildCatalogCoverage(
  requiredChecks: string[],
  finalRuleSet: RulesGraphNode[],
): CatalogCoverage {
  const presentKeys = new Set(
    finalRuleSet.map((n) => n.ruleRef.toLowerCase()),
  );
  const applicable = [...new Set(requiredChecks.map((r) => r.trim()).filter(Boolean))];
  const present: string[] = [];
  const missing: string[] = [];
  for (const check of applicable) {
    if (refCoveredInSet(check, presentKeys, finalRuleSet)) {
      present.push(check);
    } else {
      missing.push(check);
    }
  }
  return {
    applicableRequiresChecks: applicable,
    present,
    missing,
  };
}

/**
 * Derive coverage honesty from gaps, catalog, and complexity_class pathology.
 * catalog_gap → best_effort (decidable, curation incomplete).
 * insufficient only for pathological_state (parse/citation → degradedReason downstream).
 */
export function deriveCoverageRegime(input: {
  gaps: string[];
  catalog: CatalogCoverage;
  pathological?: boolean;
}): CoverageDerivation {
  if (input.pathological) {
    return {
      coverageRegime: 'insufficient',
      insufficientReason: 'pathological_state',
    };
  }
  if (input.gaps.length > 0 || input.catalog.missing.length > 0) {
    return {
      coverageRegime: 'best_effort',
      coverageCause: 'catalog_gap',
    };
  }
  return { coverageRegime: 'guaranteed' };
}

function wrap(
  audit: AuditorResult,
  finalRuleSet: RulesGraphNode[],
  auditorDroppedRefs: DroppedRef[],
  resurrectedRefs: string[],
  requiredChecks: string[],
): AuditorPassResult {
  return {
    audit,
    finalRuleSet,
    auditorDroppedRefs,
    resurrectedRefs,
    requiredChecks,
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
  return hit.length >= 2;
}

/** Parent seed covered if present or a child/lettered subrule is in the set. */
export function refCoveredInSet(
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
