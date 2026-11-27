import {
  buildHintTokenSet,
  partitionRuleTiers,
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

  let citationWarning: string | null = null;
  if (input.seeds.length > 0 && core.size > 0 && !coreHit) {
    citationWarning = 'no_core_citations';
  } else if (rejected.length > 0 && uniqueKept.length === 0) {
    citationWarning = 'peripheral_citations_rejected';
  }

  return {
    citations: uniqueKept,
    rejected: dedupeCites(rejected),
    coreRefs: [...core],
    peripheralRefs: [...peripheral],
    citationWarning,
  };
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
