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
  'REQUIRES_CHECK',
  'REFERENCES',
  'OVERRIDES',
  'APPLIES_IN_LAYER',
];

/**
 * Expand a CR reference closure from seed rule ids with **full traversal**
 * under edge-follow policy (no maxRules / maxDepth / maxTokens caps).
 * Semantic prune belongs to the auditor; prompt token budget is separate.
 * Section PART_OF / section REFERENCES are not auto-expanded.
 * Deep REFERENCES→REFERENCES require query hint overlap.
 * REQUIRES_CHECK edges are always followed from nodes in the closure.
 *
 * @param _budget Ignored (deprecated). Kept for call-site compatibility.
 */
export function expandRulesClosure(
  graph: RulesGraphDocument,
  seeds: string[],
  _budget: GraphExpandBudget = DEFAULT_GRAPH_EXPAND_BUDGET,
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

  const expandedFrom = uniqueRefs(seeds).filter((id) => byRef.has(id));
  const visited = new Set<string>();
  const reachByRef = new Map<string, RuleReachKind>();
  const trail: ExpansionTrailEntry[] = [];
  let depthReached = 0;

  type QueueItem = { ref: string; depth: number; reach: RuleReachKind };
  const queue: QueueItem[] = expandedFrom.map((ref) => ({
    ref,
    depth: 0,
    reach: 'seed' as RuleReachKind,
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

    visited.add(item.ref);
    reachByRef.set(item.ref, item.reach);
    depthReached = Math.max(depthReached, item.depth);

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

  const ruleSet = [...visited]
    .map((id) => byRef.get(id))
    .filter((n): n is RulesGraphNode => Boolean(n));

  const tokenEstimate = ruleSet.reduce(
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
    budgetHit: false,
    pruned: false,
    droppedRefs: [],
    reachByRef: reachRecord,
    crVersion: graph.crVersion,
    expansionTrail: trail.slice(0, 200),
    tokenEstimate,
  };
}

type FollowResult =
  | { ok: true; nextReach: RuleReachKind }
  | { ok: false; reason: string };

/**
 * Whether expand would follow this edge (shared with auditor gap policy).
 * Does not treat visited targets as followable for gap purposes when `ignoreVisited`.
 */
export function wouldFollowEdge(
  edge: RulesGraphEdge,
  fromNode: RulesGraphNode,
  byRef: Map<string, RulesGraphNode>,
  fromReach: RuleReachKind,
  hintTokens: Set<string>,
  preferred: Set<string>,
  opts: { visited?: Set<string>; ignoreVisited?: boolean } = {},
): FollowResult {
  const visited = opts.visited ?? new Set<string>();
  if (!opts.ignoreVisited && visited.has(edge.to)) {
    return { ok: false, reason: 'missing_or_visited' };
  }
  if (!byRef.has(edge.to)) {
    return { ok: false, reason: 'missing_or_visited' };
  }
  return shouldFollowEdge(
    edge,
    fromNode,
    byRef,
    opts.ignoreVisited ? new Set() : visited,
    fromReach,
    hintTokens,
    preferred,
  );
}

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
    // Catalog REQUIRES_CHECK targets (e.g. 704.5) must not fan out every
    // lettered sibling — those inherit pin budget and crowd out real checks.
    if (fromReach === 'requires_check') {
      return { ok: false, reason: 'requires_check_part_of_blocked' };
    }
    // PART_OF always continues as part_of (never inherit requires_check).
    return { ok: true, nextReach: 'part_of' };
  }

  if (edge.type === 'REQUIRES_CHECK') {
    // Procedural deps always follow (core); never blocked as section refs.
    return { ok: true, nextReach: 'requires_check' };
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
  const sectionKey = sectionId.toLowerCase().replace(/\.$/, '');
  const prefix = `${sectionKey}.`;
  const scored: { ref: string; score: number }[] = [];
  for (const [ref, node] of byRef) {
    const key = ref.toLowerCase();
    if (!key.startsWith(prefix)) {
      continue;
    }
    let score = preferred.has(key) ? 100 : 0;
    // Prefer preferred roots that share the section (e.g. preferred 510.4 when edge→510).
    for (const pref of preferred) {
      if (pref.startsWith(prefix) && (key === pref || key.startsWith(`${pref}`))) {
        score += 80;
      }
    }
    score += tokenOverlap(node.text, hintTokens);
    // Soft baseline for combat-procedure children when hints mention damage/combat/strike.
    const combatHint =
      hintTokens.has('damage') ||
      hintTokens.has('combat') ||
      hintTokens.has('strike') ||
      hintTokens.has('blocked') ||
      hintTokens.has('blocker');
    if (combatHint && /^510\.(1[a-z]?|2|4)$/i.test(key)) {
      score += 40;
    }
    if (score > 0) {
      scored.push({ ref: node.ruleRef, score });
    }
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, Math.max(limit, 5)).map((s) => s.ref);
}

/**
 * Semantic relevance scoring for the auditor (not used by mechanical expand).
 */
export function scoreNodesForAuditorPrune(
  nodes: RulesGraphNode[],
  seeds: string[],
  hintTokens: Set<string>,
  preferred: Set<string>,
  reachByRef: Map<string, RuleReachKind> | Record<string, RuleReachKind>,
  requiredCheckKeys: Set<string>,
): { node: RulesGraphNode; score: number }[] {
  const seedSet = new Set(seeds.map((s) => s.toLowerCase()));
  const reachOf = (ref: string): RuleReachKind => {
    if (reachByRef instanceof Map) {
      return reachByRef.get(ref) ?? 'ref_peripheral';
    }
    return reachByRef[ref] ?? 'ref_peripheral';
  };
  const scored = nodes.map((node) => {
    const key = node.ruleRef.toLowerCase();
    const reach = reachOf(node.ruleRef);
    let score = 0;
    if (seedSet.has(key) || reach === 'seed') {
      score += 1000;
    }
    if (requiredCheckKeys.has(key) || reach === 'requires_check') {
      score += 900;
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
  return scored;
}

/** Targets of REQUIRES_CHECK edges whose `from` is in the candidate set. */
export function collectRequiresCheckTargets(
  graph: RulesGraphDocument,
  candidateRefs: readonly string[],
): string[] {
  const present = new Set(candidateRefs.map((r) => r.toLowerCase()));
  const out: string[] = [];
  const seen = new Set<string>();
  for (const edge of graph.edges) {
    if (edge.type !== 'REQUIRES_CHECK') {
      continue;
    }
    if (!present.has(edge.from.toLowerCase())) {
      continue;
    }
    const key = edge.to.toLowerCase();
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    out.push(edge.to);
  }
  return out;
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
        kind === 'ref_from_seed' ||
        kind === 'requires_check'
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

/**
 * Sort for prompt injection by graph role:
 * pins/REQUIRES_CHECK → seeds → PART_OF → REFERENCES (ref_from_seed) → peripheral.
 */
export function sortNodesByRelevance(
  nodes: RulesGraphNode[],
  seeds: string[],
  reachByRef?: Record<string, RuleReachKind>,
  options: {
    hintTokens?: Set<string>;
    pinRefs?: string[];
  } = {},
): RulesGraphNode[] {
  const seedSet = new Set(seeds.map((s) => s.toLowerCase()));
  const pinSet = new Set(
    (options.pinRefs ?? []).map((s) => s.trim().toLowerCase()),
  );
  const hintTokens = options.hintTokens ?? new Set<string>();
  const rank = (n: RulesGraphNode): number => {
    const key = n.ruleRef.toLowerCase();
    const reach = reachByRef?.[n.ruleRef];
    if (pinSet.has(key) || reach === 'requires_check') {
      return 0;
    }
    if (seedSet.has(key) || reach === 'seed') {
      return 1;
    }
    if (reach === 'part_of') {
      return 2;
    }
    if (reach === 'ref_from_seed') {
      return 3;
    }
    return 4;
  };
  return [...nodes].sort((a, b) => {
    const dr = rank(a) - rank(b);
    if (dr !== 0) {
      return dr;
    }
    const ha = tokenOverlap(a.text, hintTokens);
    const hb = tokenOverlap(b.text, hintTokens);
    if (ha !== hb) {
      return hb - ha;
    }
    return a.ruleRef.localeCompare(b.ruleRef);
  });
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
): 'section' | 'keyword' | 'rule' | 'subrule' {
  const rid = ruleId.trim();
  if (/^\d{3}$/.test(rid)) {
    return 'section';
  }
  // Keyword ability family only (CR 702.x).
  if (/^702\.\d+[a-z]?$/i.test(rid)) {
    return 'keyword';
  }
  if (/^\d{3}\.\d+[a-z]$/i.test(rid)) {
    return 'subrule';
  }
  if (/^\d{3}\.\d+$/i.test(rid)) {
    return 'rule';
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
    pinRefs?: string[];
    hintTokens?: Set<string>;
  } = {},
): string {
  return formatClosurePassagesWithRefs(nodes, maxTokens, options).text;
}

/**
 * Inject closure into the prompt. Pinned refs (REQUIRES_CHECK) are never truncated.
 * Peripheral is truncated from the end when over maxTokens.
 * If forced pins exceed maxTokens → pinOverflow (caller marks explanation coverage;
 * when the engine already answered, do not treat overflow as undecidable game state).
 */
export function formatClosurePassagesWithRefs(
  nodes: RulesGraphNode[],
  maxTokens: number,
  options: {
    seeds?: string[];
    reachByRef?: Record<string, RuleReachKind>;
    pinRefs?: string[];
    hintTokens?: Set<string>;
  } = {},
): {
  text: string;
  injectedRuleRefs: string[];
  pinOverflow: boolean;
  omittedPinRefs: string[];
} {
  const pinRefs = options.pinRefs ?? [];
  const pinKeys = new Set(pinRefs.map((r) => r.toLowerCase()));
  const ordered = sortNodesByRelevance(
    nodes,
    options.seeds ?? [],
    options.reachByRef,
    { hintTokens: options.hintTokens, pinRefs },
  );

  const header = 'Graph closure (CR excerpts — trust these rule ids):';
  let tokens = estimateTokens(header);
  const lines: string[] = [header];
  const injectedRuleRefs: string[] = [];
  const deferredPeripheral: RulesGraphNode[] = [];
  let pinOverflow = false;
  const omittedPinRefs: string[] = [];

  const append = (node: RulesGraphNode, force: boolean): boolean => {
    const block = `- CR ${node.ruleRef}: ${node.text}`;
    const cost = estimateTokens(block);
    if (!force && tokens + cost > maxTokens) {
      return false;
    }
    if (force && tokens + cost > maxTokens) {
      pinOverflow = true;
    }
    lines.push(block);
    injectedRuleRefs.push(node.ruleRef);
    tokens += cost;
    return true;
  };

  for (const node of ordered) {
    const key = node.ruleRef.toLowerCase();
    const reach = options.reachByRef?.[node.ruleRef];
    const pinned = pinKeys.has(key) || reach === 'requires_check';
    if (pinned) {
      append(node, true);
      continue;
    }
    if (!append(node, false)) {
      deferredPeripheral.push(node);
    }
  }

  // Pins listed but absent from the node set also count as overflow/failure.
  const injectedKeys = new Set(injectedRuleRefs.map((r) => r.toLowerCase()));
  for (const pin of pinRefs) {
    if (!injectedKeys.has(pin.toLowerCase())) {
      omittedPinRefs.push(pin);
      pinOverflow = true;
    }
  }

  if (deferredPeripheral.length > 0) {
    lines.push('- … (truncated by maxTokens)');
  }

  return { text: lines.join('\n'), injectedRuleRefs, pinOverflow, omittedPinRefs };
}

/** Soft cap so plans stay usable for small on-device models. */
export const MAX_INTERPRETATION_STEPS = 10;

export type PhasedPlanStep = { label: string; ruleRefs: string[] };
export type PhasedPlanPhase = {
  id: string;
  label: string;
  steps: PhasedPlanStep[];
  note?: string;
};
export type PhasedInterpretationPlan = {
  phases: PhasedPlanPhase[];
  steps: PhasedPlanStep[];
};

/**
 * Soft cue on CR node text: the rule describes multiple sequential applications
 * (e.g. double strike "twice" / "remaining"). Not a domain table.
 */
export function suggestsRepeatedApplication(nodeText: string): boolean {
  const t = nodeText.toLowerCase();
  if (/\btwice\b/.test(t)) {
    return true;
  }
  if (/\bremaining\b/.test(t)) {
    return true;
  }
  if (/\btwo\b[\s\S]{0,40}\bsteps?\b/.test(t)) {
    return true;
  }
  if (/\bsteps?\b[\s\S]{0,40}\btwo\b/.test(t)) {
    return true;
  }
  return false;
}

function flattenPhases(phases: PhasedPlanPhase[]): PhasedPlanStep[] {
  return phases.flatMap((p) => p.steps);
}

/**
 * Phased interpretation plan from expansion trail.
 * Order: apply seed + Consult REFERENCES → REQUIRES_CHECK checkpoint →
 * optional re-apply (remaining) + checkpoint. PART_OF only fills leftover budget.
 */
export function buildPhasedInterpretationPlanFromTrail(
  trail: readonly ExpansionTrailEntry[],
  seeds: string[],
  ruleSet: RulesGraphNode[],
): PhasedInterpretationPlan {
  const present = new Map(
    ruleSet.map((n) => [n.ruleRef.toLowerCase(), n.ruleRef]),
  );
  const byRef = new Map(
    ruleSet.map((n) => [n.ruleRef.toLowerCase(), n]),
  );
  const phases: PhasedPlanPhase[] = [];
  let stepCount = 0;
  let phaseSeq = 0;
  const usedInEarlierPhase = new Set<string>();

  const room = (): boolean => stepCount < MAX_INTERPRETATION_STEPS;

  const canon = (ref: string): string | null =>
    present.get(ref.toLowerCase()) ?? null;

  const pushPhase = (
    label: string,
    steps: PhasedPlanStep[],
    note?: string,
    opts: { allowRepeatRefs?: boolean } = {},
  ): void => {
    if (steps.length === 0 || !room()) {
      return;
    }
    const capped: PhasedPlanStep[] = [];
    const seenInPhase = new Set<string>();
    for (const s of steps) {
      if (!room()) {
        break;
      }
      const ref = s.ruleRefs[0];
      if (!ref) {
        continue;
      }
      const key = ref.toLowerCase();
      if (seenInPhase.has(key)) {
        continue;
      }
      if (!opts.allowRepeatRefs && usedInEarlierPhase.has(key)) {
        // Still allow check targets to reappear in later checkpoint phases.
        const isCheckLabel = s.label.startsWith('After ');
        if (!isCheckLabel) {
          continue;
        }
      }
      seenInPhase.add(key);
      capped.push(s);
      stepCount += 1;
      if (!s.label.startsWith('After ')) {
        usedInEarlierPhase.add(key);
      }
    }
    if (capped.length === 0) {
      return;
    }
    phaseSeq += 1;
    phases.push({
      id: String(phaseSeq),
      label,
      steps: capped,
      ...(note ? { note } : {}),
    });
  };

  const checksFrom = (fromRef: string): PhasedPlanStep[] => {
    const out: PhasedPlanStep[] = [];
    const seen = new Set<string>();
    for (const t of trail) {
      if (
        t.skipped ||
        t.type !== 'REQUIRES_CHECK' ||
        t.from.toLowerCase() !== fromRef.toLowerCase()
      ) {
        continue;
      }
      const to = canon(t.to);
      if (!to || seen.has(to.toLowerCase())) {
        continue;
      }
      seen.add(to.toLowerCase());
      out.push({
        label: `After ${t.from}, check ${to}`,
        ruleRefs: [to],
      });
    }
    return out;
  };

  const refsFrom = (fromRef: string): PhasedPlanStep[] => {
    const out: PhasedPlanStep[] = [];
    const seen = new Set<string>();
    for (const t of trail) {
      if (
        t.skipped ||
        (t.type !== 'REFERENCES' && t.type !== 'OVERRIDES') ||
        t.from.toLowerCase() !== fromRef.toLowerCase()
      ) {
        continue;
      }
      const to = canon(t.to);
      if (!to || seen.has(to.toLowerCase())) {
        continue;
      }
      seen.add(to.toLowerCase());
      out.push({ label: `Consult ${to}`, ruleRefs: [to] });
    }
    return out;
  };

  const seedList = uniqueRefs(seeds).filter((s) => present.has(s.toLowerCase()));
  const seedKeys = new Set(seedList.map((s) => s.toLowerCase()));

  // Anchors = nodes that own REQUIRES_CHECK in the trail (seeds first).
  const checkOwners = new Set<string>();
  for (const t of trail) {
    if (t.skipped || t.type !== 'REQUIRES_CHECK') {
      continue;
    }
    if (present.has(t.from.toLowerCase())) {
      checkOwners.add(t.from.toLowerCase());
    }
  }
  const anchors: string[] = [];
  for (const s of seedList) {
    if (checkOwners.has(s.toLowerCase())) {
      anchors.push(s);
    }
  }
  for (const key of checkOwners) {
    if (!anchors.some((a) => a.toLowerCase() === key)) {
      anchors.push(present.get(key)!);
    }
  }

  const partOfParent = new Map<string, string>();
  for (const t of trail) {
    if (!t.skipped && t.type === 'PART_OF') {
      partOfParent.set(t.to.toLowerCase(), t.from);
    }
  }

  for (const anchor of anchors) {
    if (!room()) {
      break;
    }
    const anchorCanon = canon(anchor)!;
    const anchorNode = byRef.get(anchor.toLowerCase());
    const multi = suggestsRepeatedApplication(anchorNode?.text ?? '');
    const parent = partOfParent.get(anchor.toLowerCase());
    const consultRefs = refsFrom(anchor);
    // Prefer procedural 510.x anchors over re-applying keyword ability text.
    const proceduralConsult = consultRefs.find((s) =>
      /^510(\.|$)/i.test(s.ruleRefs[0] ?? ''),
    );
    const applyLabel =
      parent && !seedKeys.has(anchor.toLowerCase())
        ? `Apply ${anchorCanon} in context of ${parent}`
        : `Apply ${anchorCanon}`;

    if (multi && proceduralConsult && room()) {
      const procRef = proceduralConsult.ruleRefs[0];
      pushPhase(`Combat damage procedure (${procRef})`, [
        { label: applyLabel, ruleRefs: [anchorCanon] },
        proceduralConsult,
        ...consultRefs.filter((s) => s.ruleRefs[0] !== procRef),
      ]);
      const procChecks = [
        ...checksFrom(procRef),
        ...checksFrom(anchor),
      ];
      pushPhase(
        `Required checks during ${procRef}`,
        procChecks,
        'After each combat damage step: SBAs, then priority (510.3), then the next step. Removed creatures do not deal damage in later steps; survivors with double strike still may.',
        { allowRepeatRefs: true },
      );
      continue;
    }

    const applySteps: PhasedPlanStep[] = [
      { label: applyLabel, ruleRefs: [anchorCanon] },
      ...consultRefs,
    ];
    pushPhase(`Apply ${anchorCanon}`, applySteps);

    const checkSteps = checksFrom(anchor);
    pushPhase(
      `Required checks after ${anchorCanon}`,
      checkSteps,
      'Apply these checks before any subsequent application of the same rule. Objects removed here do not participate later.',
      { allowRepeatRefs: true },
    );
  }

  // Seeds without REQUIRES_CHECK — short apply phase.
  for (const seed of seedList) {
    if (!room()) {
      break;
    }
    if (checkOwners.has(seed.toLowerCase())) {
      continue;
    }
    const seedCanon = canon(seed)!;
    if (usedInEarlierPhase.has(seedCanon.toLowerCase())) {
      continue;
    }
    pushPhase(`Apply ${seedCanon}`, [
      { label: `Apply ${seedCanon}`, ruleRefs: [seedCanon] },
      ...refsFrom(seed),
    ]);
  }

  // PART_OF only fills leftover budget (never before anchor apply/ref/check).
  if (room()) {
    const partSteps: PhasedPlanStep[] = [];
    const followed = trail
      .filter((t) => !t.skipped && t.type === 'PART_OF')
      .slice()
      .sort((a, b) => a.depth - b.depth);
    for (const t of followed) {
      const to = canon(t.to);
      if (!to || usedInEarlierPhase.has(to.toLowerCase())) {
        continue;
      }
      partSteps.push({
        label: `Apply ${to} in context of ${t.from}`,
        ruleRefs: [to],
      });
    }
    if (partSteps.length > 0) {
      pushPhase('Contextual subrules', partSteps);
    }
  }

  return { phases, steps: flattenPhases(phases) };
}

/** @deprecated Prefer buildPhasedInterpretationPlanFromTrail */
export function buildInterpretationPlanFromTrail(
  trail: readonly ExpansionTrailEntry[],
  seeds: string[],
  ruleSet: RulesGraphNode[],
): PhasedInterpretationPlan {
  return buildPhasedInterpretationPlanFromTrail(trail, seeds, ruleSet);
}

export function buildFallbackInterpretationPlan(
  seeds: string[],
  ruleSet: RulesGraphNode[],
  edges: readonly RulesGraphEdge[] = [],
  trail: readonly ExpansionTrailEntry[] = [],
): PhasedInterpretationPlan {
  if (trail.length > 0) {
    return buildPhasedInterpretationPlanFromTrail(trail, seeds, ruleSet);
  }
  const synthetic: ExpansionTrailEntry[] = edges
    .filter((e) => e.type === 'REQUIRES_CHECK')
    .map((e) => ({
      from: e.from,
      to: e.to,
      type: e.type,
      depth: 1,
    }));
  return buildPhasedInterpretationPlanFromTrail(synthetic, seeds, ruleSet);
}
