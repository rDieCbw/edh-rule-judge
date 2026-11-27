import type {
  ExpansionTrailEntry,
  GraphExpandBudget,
  GraphExpandHints,
  GraphExpandResult,
  RuleReachKind,
  RulesGraphDocument,
  RulesGraphEdge,
  RulesGraphEdgeType,
  RulesGraphNode,
} from './rules-graph.types';
import { DEFAULT_GRAPH_EXPAND_BUDGET } from './rules-graph.types';

const EDGE_ORDER: RulesGraphEdgeType[] = [
  'PART_OF',
  'REFERENCES',
  'OVERRIDES',
  'APPLIES_IN_LAYER',
];

/**
 * Expand a CR reference closure from seed rule ids under budget + relevance tiers.
 * Section PART_OF / section REFERENCES are not auto-expanded.
 * Deep REFERENCES→REFERENCES require query hint overlap.
 */
export function expandRulesClosure(
  graph: RulesGraphDocument,
  seeds: string[],
  budget: GraphExpandBudget = DEFAULT_GRAPH_EXPAND_BUDGET,
  hints: GraphExpandHints = {},
): GraphExpandResult {
  const byRef = new Map(graph.nodes.map((n) => [n.ruleRef, n]));
  const outEdges = new Map<string, RulesGraphEdge[]>();
  for (const edge of graph.edges) {
    const list = outEdges.get(edge.from) ?? [];
    list.push(edge);
    outEdges.set(edge.from, list);
  }
  for (const [, list] of outEdges) {
    list.sort(
      (a, b) => EDGE_ORDER.indexOf(a.type) - EDGE_ORDER.indexOf(b.type),
    );
  }

  const hintTokens = buildHintTokens(hints);
  const preferred = new Set(
    (hints.preferredRuleRefs ?? []).map((r) => r.trim().toLowerCase()),
  );
  const seedSet = new Set(
    uniqueRefs(seeds).map((s) => s.toLowerCase()),
  );

  const expandedFrom = uniqueRefs(seeds).filter((id) => byRef.has(id));
  const visited = new Set<string>();
  const reachByRef = new Map<string, RuleReachKind>();
  const trail: ExpansionTrailEntry[] = [];
  let depthReached = 0;
  let budgetHit = false;
  let tokenEstimate = 0;

  type QueueItem = { ref: string; depth: number; reach: RuleReachKind };
  const queue: QueueItem[] = expandedFrom.map((ref) => ({
    ref,
    depth: 0,
    reach: 'seed',
  }));

  while (queue.length > 0) {
    const item = queue.shift();
    if (!item) {
      break;
    }
    if (visited.has(item.ref)) {
      continue;
    }
    const node = byRef.get(item.ref);
    if (!node) {
      continue;
    }

    const nextTokens = tokenEstimate + estimateTokens(node.text);
    if (visited.size >= budget.maxRules || nextTokens > budget.maxTokens) {
      budgetHit = true;
      break;
    }
    if (item.depth > budget.maxDepth) {
      budgetHit = true;
      continue;
    }

    visited.add(item.ref);
    reachByRef.set(item.ref, item.reach);
    tokenEstimate = nextTokens;
    depthReached = Math.max(depthReached, item.depth);

    if (item.depth >= budget.maxDepth) {
      const pending = (outEdges.get(item.ref) ?? []).some((edge) =>
        shouldFollowEdge(
          edge,
          node,
          byRef,
          visited,
          item.reach,
          hintTokens,
          preferred,
        ),
      );
      if (pending) {
        budgetHit = true;
      }
      continue;
    }

    for (const edge of outEdges.get(item.ref) ?? []) {
      if (visited.has(edge.to) || !byRef.has(edge.to)) {
        continue;
      }
      const follow = shouldFollowEdge(
        edge,
        node,
        byRef,
        visited,
        item.reach,
        hintTokens,
        preferred,
      );
      if (!follow.ok) {
        trail.push({
          from: edge.from,
          to: edge.to,
          type: edge.type,
          depth: item.depth + 1,
          skipped: true,
          reason: follow.reason,
        });
        if (
          edge.type === 'REFERENCES' &&
          (edge.granularity ?? classifyGranularity(edge.to)) === 'section'
        ) {
          const picks = pickSectionChildren(
            edge.to,
            byRef,
            hintTokens,
            preferred,
            3,
          );
          for (const childRef of picks) {
            if (visited.has(childRef)) {
              continue;
            }
            if (
              visited.size +
                queue.filter((q) => !visited.has(q.ref)).length >=
              budget.maxRules
            ) {
              budgetHit = true;
              break;
            }
            trail.push({
              from: edge.from,
              to: childRef,
              type: edge.type,
              depth: item.depth + 1,
              reason: 'section_child_hint_match',
            });
            queue.push({
              ref: childRef,
              depth: item.depth + 1,
              reach: 'ref_from_seed',
            });
          }
        }
        continue;
      }

      if (
        visited.size + queue.filter((q) => !visited.has(q.ref)).length >=
        budget.maxRules
      ) {
        budgetHit = true;
        break;
      }
      trail.push({
        from: edge.from,
        to: edge.to,
        type: edge.type,
        depth: item.depth + 1,
      });
      queue.push({
        ref: edge.to,
        depth: item.depth + 1,
        reach: follow.nextReach!,
      });
    }
  }

  if (queue.some((q) => !visited.has(q.ref))) {
    budgetHit = true;
  }

  let ruleSet = [...visited]
    .map((id) => byRef.get(id))
    .filter((n): n is RulesGraphNode => Boolean(n));

  let pruned = false;
  let relevancePruned = false;
  let droppedRefs: string[] = [];

  if (budgetHit) {
    const before = new Set(ruleSet.map((n) => n.ruleRef));
    ruleSet = pruneRuleSet(
      ruleSet,
      expandedFrom,
      hintTokens,
      preferred,
      reachByRef,
      budget,
    );
    pruned = true;
    droppedRefs = [...before].filter(
      (r) => !ruleSet.some((n) => n.ruleRef === r),
    );
  }

  const maxRelevant =
    budget.maxRelevantRules ?? DEFAULT_GRAPH_EXPAND_BUDGET.maxRelevantRules!;
  if (ruleSet.length > maxRelevant) {
    const before = ruleSet.map((n) => n.ruleRef);
    ruleSet = pruneRuleSet(
      ruleSet,
      expandedFrom,
      hintTokens,
      preferred,
      reachByRef,
      { ...budget, maxRules: maxRelevant },
    );
    relevancePruned = true;
    pruned = true;
    const kept = new Set(ruleSet.map((n) => n.ruleRef));
    droppedRefs = uniqueRefs([
      ...droppedRefs,
      ...before.filter((r) => !kept.has(r)),
    ]);
  }

  // Drop reach entries for pruned nodes.
  const keptKeys = new Set(ruleSet.map((n) => n.ruleRef));
  for (const key of [...reachByRef.keys()]) {
    if (!keptKeys.has(key)) {
      reachByRef.delete(key);
    }
  }

  tokenEstimate = ruleSet.reduce(
    (sum, n) => sum + estimateTokens(n.text),
    0,
  );

  const reachRecord: Record<string, RuleReachKind> = {};
  for (const [k, v] of reachByRef) {
    reachRecord[k] = v;
  }

  return {
    ruleSet,
    expandedFrom,
    depthReached,
    budgetHit,
    pruned,
    relevancePruned,
    droppedRefs: droppedRefs.slice(0, 40),
    reachByRef: reachRecord,
    crVersion: graph.crVersion,
    expansionTrail: trail,
    tokenEstimate,
  };
}

type FollowResult =
  | { ok: true; nextReach: RuleReachKind }
  | { ok: false; reason: string };

function shouldFollowEdge(
  edge: RulesGraphEdge,
  fromNode: RulesGraphNode,
  byRef: Map<string, RulesGraphNode>,
  visited: Set<string>,
  fromReach: RuleReachKind,
  hintTokens: Set<string>,
  preferred: Set<string>,
): FollowResult {
  if (visited.has(edge.to) || !byRef.has(edge.to)) {
    return { ok: false, reason: 'missing_or_visited' };
  }
  const fromKind = fromNode.nodeKind ?? inferNodeKind(fromNode.ruleRef);
  const granularity = edge.granularity ?? classifyGranularity(edge.to);
  const target = byRef.get(edge.to)!;

  if (edge.type === 'PART_OF') {
    if (fromKind === 'section') {
      return { ok: false, reason: 'section_part_of_blocked' };
    }
    // Stay in seed lineage when walking PART_OF from seed/part_of.
    const next: RuleReachKind =
      fromReach === 'seed' || fromReach === 'part_of' ? 'part_of' : fromReach;
    return { ok: true, nextReach: next };
  }

  if (edge.type === 'REFERENCES' || edge.type === 'OVERRIDES') {
    if (granularity === 'section') {
      return { ok: false, reason: 'section_ref_no_auto_expand' };
    }
    const toKey = edge.to.toLowerCase();
    const hinted =
      preferred.has(toKey) || tokenOverlap(target.text, hintTokens) > 0;

    // Depth-1 REFERENCES from seed or PART_OF(seed): core tier, always follow.
    if (fromReach === 'seed' || fromReach === 'part_of') {
      return { ok: true, nextReach: 'ref_from_seed' };
    }
    // REFERENCES→REFERENCES (peripheral): require hint overlap.
    if (!hinted) {
      return { ok: false, reason: 'ref_needs_hint' };
    }
    return { ok: true, nextReach: 'ref_peripheral' };
  }

  if (edge.type === 'APPLIES_IN_LAYER' && granularity === 'section') {
    return { ok: false, reason: 'section_layer_blocked' };
  }
  return { ok: true, nextReach: 'ref_peripheral' };
}

function pickSectionChildren(
  sectionId: string,
  byRef: Map<string, RulesGraphNode>,
  hintTokens: Set<string>,
  preferred: Set<string>,
  limit: number,
): string[] {
  const prefix = `${sectionId.toLowerCase()}.`;
  const scored: { ref: string; score: number }[] = [];
  for (const [ref, node] of byRef) {
    const key = ref.toLowerCase();
    if (!key.startsWith(prefix)) {
      continue;
    }
    let score = preferred.has(key) ? 100 : 0;
    score += tokenOverlap(node.text, hintTokens);
    if (score > 0) {
      scored.push({ ref, score });
    }
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.ref);
}

function pruneRuleSet(
  nodes: RulesGraphNode[],
  seeds: string[],
  hintTokens: Set<string>,
  preferred: Set<string>,
  reachByRef: Map<string, RuleReachKind>,
  budget: GraphExpandBudget,
): RulesGraphNode[] {
  const seedSet = new Set(seeds.map((s) => s.toLowerCase()));
  const scored = nodes.map((node) => {
    const key = node.ruleRef.toLowerCase();
    const reach = reachByRef.get(node.ruleRef) ?? 'ref_peripheral';
    let score = 0;
    if (seedSet.has(key) || reach === 'seed') {
      score += 1000;
    }
    if (reach === 'part_of') {
      score += 800;
    }
    if (reach === 'ref_from_seed') {
      score += 500;
    }
    if (reach === 'ref_peripheral') {
      score += 50;
    }
    if (preferred.has(key)) {
      score += 200;
    }
    score += tokenOverlap(node.text, hintTokens) * 10;
    for (const seed of seedSet) {
      if (
        key.startsWith(`${seed}.`) ||
        (key.startsWith(seed) && /[a-z]$/i.test(key))
      ) {
        score += 80;
      }
    }
    return { node, score };
  });
  scored.sort((a, b) => b.score - a.score);

  const kept: RulesGraphNode[] = [];
  let tokens = 0;
  for (const item of scored) {
    if (kept.length >= budget.maxRules) {
      break;
    }
    const cost = estimateTokens(item.node.text);
    if (tokens + cost > budget.maxTokens) {
      continue;
    }
    kept.push(item.node);
    tokens += cost;
  }
  return kept;
}

/**
 * Core = seeds ∪ PART_OF lineage ∪ REFERENCES taken from seeds.
 * Peripheral = remaining nodes in the rule set.
 */
export function partitionRuleTiers(
  seeds: string[],
  ruleSet: RulesGraphNode[],
  reachByRef?: Record<string, RuleReachKind>,
): { core: Set<string>; peripheral: Set<string> } {
  const present = new Map(
    ruleSet.map((n) => [n.ruleRef.toLowerCase(), n.ruleRef]),
  );
  const core = new Set<string>();

  if (reachByRef && Object.keys(reachByRef).length > 0) {
    for (const [ref, kind] of Object.entries(reachByRef)) {
      if (
        kind === 'seed' ||
        kind === 'part_of' ||
        kind === 'ref_from_seed'
      ) {
        const canon = present.get(ref.toLowerCase()) ?? ref;
        if (present.has(ref.toLowerCase())) {
          core.add(canon);
        }
      }
    }
  } else {
    for (const seed of uniqueRefs(seeds)) {
      const key = seed.toLowerCase();
      if (present.has(key)) {
        core.add(present.get(key)!);
      }
    }
    let grew = true;
    while (grew) {
      grew = false;
      for (const node of ruleSet) {
        const key = node.ruleRef.toLowerCase();
        if (core.has(node.ruleRef)) {
          continue;
        }
        const parent = node.parentRef?.toLowerCase();
        if (parent && [...core].some((c) => c.toLowerCase() === parent)) {
          core.add(node.ruleRef);
          grew = true;
          continue;
        }
        for (const c of core) {
          if (
            key.startsWith(`${c.toLowerCase()}.`) ||
            (key.startsWith(c.toLowerCase()) && /[a-z]$/i.test(key))
          ) {
            core.add(node.ruleRef);
            grew = true;
            break;
          }
        }
      }
    }
    for (const node of ruleSet) {
      if (!core.has(node.ruleRef)) {
        continue;
      }
      if (!uniqueRefs(seeds).some((s) => s.toLowerCase() === node.ruleRef.toLowerCase())) {
        continue;
      }
      for (const ref of node.references) {
        const canon = present.get(ref.toLowerCase());
        if (canon) {
          core.add(canon);
        }
      }
    }
  }

  const peripheral = new Set<string>();
  for (const node of ruleSet) {
    if (!core.has(node.ruleRef)) {
      peripheral.add(node.ruleRef);
    }
  }
  return { core, peripheral };
}

/** Sort nodes seeds → part_of → ref_from_seed → peripheral for prompt injection. */
export function sortNodesByRelevance(
  nodes: RulesGraphNode[],
  seeds: string[],
  reachByRef?: Record<string, RuleReachKind>,
): RulesGraphNode[] {
  const seedSet = new Set(seeds.map((s) => s.toLowerCase()));
  const rank = (n: RulesGraphNode): number => {
    const reach = reachByRef?.[n.ruleRef];
    if (seedSet.has(n.ruleRef.toLowerCase()) || reach === 'seed') {
      return 0;
    }
    if (reach === 'part_of') {
      return 1;
    }
    if (reach === 'ref_from_seed') {
      return 2;
    }
    return 3;
  };
  return [...nodes].sort(
    (a, b) => rank(a) - rank(b) || a.ruleRef.localeCompare(b.ruleRef),
  );
}

function buildHintTokens(hints: GraphExpandHints): Set<string> {
  const blob = [
    hints.queryText ?? '',
    ...(hints.englishCanonicals ?? []),
    ...(hints.preferredRuleRefs ?? []),
  ]
    .join(' ')
    .toLowerCase();
  const tokens = blob.match(/[\p{L}\p{N}]+/gu) ?? [];
  return new Set(tokens.filter((t) => t.length > 2));
}

export function tokenOverlap(text: string, hints: Set<string>): number {
  if (hints.size === 0) {
    return 0;
  }
  const tokens = text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  let score = 0;
  for (const token of tokens) {
    if (hints.has(token)) {
      score += 1;
    }
  }
  return score;
}

export function buildHintTokenSet(hints: GraphExpandHints): Set<string> {
  return buildHintTokens(hints);
}

export function classifyGranularity(ruleId: string): 'rule' | 'section' {
  return /^\d{3}$/.test(ruleId.trim()) ? 'section' : 'rule';
}

export function inferNodeKind(
  ruleId: string,
): 'section' | 'keyword' | 'rule' {
  const rid = ruleId.trim();
  if (/^\d{3}$/.test(rid)) {
    return 'section';
  }
  if (/^\d{3}\.\d+[a-z]?$/i.test(rid)) {
    return 'keyword';
  }
  return 'rule';
}

export function estimateTokens(text: string): number {
  return Math.max(1, Math.ceil(text.length / 4));
}

export function uniqueRefs(refs: string[]): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const raw of refs) {
    const id = raw.trim();
    if (!id) {
      continue;
    }
    const key = id.toLowerCase();
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    out.push(id);
  }
  return out;
}

/** Format closure texts for the system prompt under a token budget. */
export function formatClosurePassages(
  nodes: RulesGraphNode[],
  maxTokens: number,
  options: {
    seeds?: string[];
    reachByRef?: Record<string, RuleReachKind>;
  } = {},
): string {
  const ordered = sortNodesByRelevance(
    nodes,
    options.seeds ?? [],
    options.reachByRef,
  );
  const lines: string[] = [
    'Graph closure (CR excerpts — trust these rule ids):',
  ];
  let tokens = estimateTokens(lines[0] ?? '');
  const injected: string[] = [];
  for (const node of ordered) {
    const block = `- CR ${node.ruleRef}: ${node.text}`;
    const cost = estimateTokens(block);
    if (tokens + cost > maxTokens) {
      lines.push('- … (truncated by maxTokens)');
      break;
    }
    lines.push(block);
    injected.push(node.ruleRef);
    tokens += cost;
  }
  return lines.join('\n');
}

/** Same as formatClosurePassages but also returns which refs were injected. */
export function formatClosurePassagesWithRefs(
  nodes: RulesGraphNode[],
  maxTokens: number,
  options: {
    seeds?: string[];
    reachByRef?: Record<string, RuleReachKind>;
  } = {},
): { text: string; injectedRuleRefs: string[] } {
  const ordered = sortNodesByRelevance(
    nodes,
    options.seeds ?? [],
    options.reachByRef,
  );
  const lines: string[] = [
    'Graph closure (CR excerpts — trust these rule ids):',
  ];
  let tokens = estimateTokens(lines[0] ?? '');
  const injectedRuleRefs: string[] = [];
  for (const node of ordered) {
    const block = `- CR ${node.ruleRef}: ${node.text}`;
    const cost = estimateTokens(block);
    if (tokens + cost > maxTokens) {
      lines.push('- … (truncated by maxTokens)');
      break;
    }
    lines.push(block);
    injectedRuleRefs.push(node.ruleRef);
    tokens += cost;
  }
  return { text: lines.join('\n'), injectedRuleRefs };
}

/** Deterministic interpretation steps from seeds + PART_OF children in the set. */
export function buildFallbackInterpretationPlan(
  seeds: string[],
  ruleSet: RulesGraphNode[],
): { steps: { label: string; ruleRefs: string[] }[] } {
  const present = new Map(
    ruleSet.map((n) => [n.ruleRef.toLowerCase(), n.ruleRef]),
  );
  const steps: { label: string; ruleRefs: string[] }[] = [];
  for (const seed of uniqueRefs(seeds)) {
    const refs: string[] = [];
    const seedKey = seed.toLowerCase();
    if (present.has(seedKey)) {
      refs.push(present.get(seedKey)!);
    }
    for (const node of ruleSet) {
      const key = node.ruleRef.toLowerCase();
      if (key === seedKey) {
        continue;
      }
      if (
        key.startsWith(`${seedKey}.`) ||
        (key.startsWith(seedKey) && /[a-z]$/i.test(key))
      ) {
        refs.push(node.ruleRef);
      }
    }
    if (refs.length === 0) {
      continue;
    }
    steps.push({
      label: `Apply ${seed}`,
      ruleRefs: uniqueRefs(refs),
    });
  }
  return { steps };
}
