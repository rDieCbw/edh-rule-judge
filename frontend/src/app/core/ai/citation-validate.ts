import {
  buildHintTokenSet,
  partitionRuleTiers,
  refCoveredInSet,
  tokenOverlap,
  type GraphExpandHints,
  type RuleReachKind,
  type RulesGraphNode,
} from '../rag';

export type CitationTierResult = {
  citations: string[];
  rejected: string[];
  coreRefs: string[];
  peripheralRefs: string[];
  citationWarning: string | null;
};

function citationToRuleId(cite: string): string {
  return cite.replace(/^\{?\s*CR\s+/i, '').replace(/\s*\}?$/, '').trim();
}

/**
 * Filter citations by structural tiers of the graph closure.
 * Peripheral cites without query-hint overlap are dropped.
 * If seeds exist but no core cite remains → citationWarning.
 */
export function validateCitationsByTier(input: {
  citations: string[];
  seeds: string[];
  ruleSet: RulesGraphNode[];
  reachByRef?: Record<string, RuleReachKind>;
  hints?: GraphExpandHints;
}): CitationTierResult {
  const { core, peripheral } = partitionRuleTiers(
    input.seeds,
    input.ruleSet,
    input.reachByRef,
  );
  const hintTokens = buildHintTokenSet(input.hints ?? {});
  const byRef = new Map(
    input.ruleSet.map((n) => [n.ruleRef.toLowerCase(), n]),
  );

  const kept: string[] = [];
  const rejected: string[] = [];

  for (const cite of input.citations) {
    const id = citationToRuleId(cite);
    if (!id) {
      continue;
    }
    const key = id.toLowerCase();
    const canon =
      [...core, ...peripheral].find((r) => r.toLowerCase() === key) ?? id;
    const node = byRef.get(key);
    // Reject bare headers / empty bodies (not useful as citations).
    if (node && isHeaderOnlyRule(node.text)) {
      rejected.push(cite.startsWith('CR') ? cite : `CR ${canon}`);
      continue;
    }

    if ([...core].some((r) => r.toLowerCase() === key)) {
      kept.push(cite.startsWith('CR') ? cite : `CR ${canon}`);
      continue;
    }

    if ([...peripheral].some((r) => r.toLowerCase() === key)) {
      const node = byRef.get(key);
      const hinted =
        node != null &&
        (tokenOverlap(node.text, hintTokens) > 0 ||
          (input.hints?.preferredRuleRefs ?? []).some(
            (p) => p.toLowerCase() === key,
          ));
      if (hinted) {
        kept.push(cite.startsWith('CR') ? cite : `CR ${canon}`);
      } else {
        rejected.push(cite.startsWith('CR') ? cite : `CR ${canon}`);
      }
      continue;
    }

    // Not in closure — drop (caller may have already filtered allowlist).
    rejected.push(cite.startsWith('CR') ? cite : `CR ${id}`);
  }

  const uniqueKept = dedupeCites(kept);
  const coreHit = uniqueKept.some((c) =>
    [...core].some((r) => r.toLowerCase() === citationToRuleId(c).toLowerCase()),
  );

  const requiredCheckRefs = Object.entries(input.reachByRef ?? {})
    .filter(([, kind]) => kind === 'requires_check')
    .map(([ref]) => ref);
  // Cited ids — a lettered child covers a header parent (e.g. 704.5f → 704.5).
  const citedIds = uniqueKept.map((c) => citationToRuleId(c));
  const citedSet = new Set(citedIds.map((id) => id.toLowerCase()));
  const citedAsNodes: RulesGraphNode[] = citedIds.map((ruleRef) => {
    const existing = byRef.get(ruleRef.toLowerCase());
    return (
      existing ?? {
        ruleRef,
        text: '',
        parentRef: null,
        subrules: [],
        references: [],
        overrides: [],
        layer: null,
      }
    );
  });
  const requiredCited = requiredCheckRefs.every((ref) =>
    refCoveredInSet(ref, citedSet, citedAsNodes),
  );

  let citationWarning: string | null = null;
  if (input.seeds.length > 0 && core.size > 0 && !coreHit) {
    citationWarning = 'no_core_citations';
  } else if (rejected.length > 0 && uniqueKept.length === 0) {
    citationWarning = 'peripheral_citations_rejected';
  } else if (requiredCheckRefs.length > 0 && !requiredCited) {
    citationWarning = 'missing_requires_check_citations';
  }

  return {
    citations: uniqueKept,
    rejected: dedupeCites(rejected),
    coreRefs: [...core],
    peripheralRefs: [...peripheral],
    citationWarning,
  };
}

function isHeaderOnlyRule(text: string): boolean {
  const trimmed = text.trim();
  if (trimmed.length < 8) {
    return true;
  }
  // Bare ability/title lines (e.g. "Double Strike") — few words, no sentence end.
  const words = trimmed.split(/\s+/).filter(Boolean);
  return !/[.?!]/.test(trimmed) && words.length <= 3;
}

function dedupeCites(cites: string[]): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const c of cites) {
    const id = citationToRuleId(c);
    const key = id.toLowerCase();
    if (!key || seen.has(key)) {
      continue;
    }
    seen.add(key);
    out.push(`CR ${id}`);
  }
  return out;
}
