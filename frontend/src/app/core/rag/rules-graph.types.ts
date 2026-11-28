export type RulesGraphEdgeType =
  | 'PART_OF'
  | 'REFERENCES'
  | 'OVERRIDES'
  | 'APPLIES_IN_LAYER'
  | 'REQUIRES_CHECK';

export type EdgeGranularity = 'rule' | 'section';

export type RulesGraphNodeKind = 'section' | 'keyword' | 'rule' | 'subrule';

/** How a node entered the closure (structural tier — not domain content). */
export type RuleReachKind =
  | 'seed'
  | 'part_of'
  | 'ref_from_seed'
  | 'ref_peripheral'
  | 'requires_check';

export type RulesGraphNode = {
  ruleRef: string;
  text: string;
  parentRef: string | null;
  subrules: string[];
  references: string[];
  overrides: string[];
  /** Major-section roots from "See section N" (mapped N → N00 when present). */
  sectionReferences?: string[];
  /** Continuous-effect layer "1".."7" when known. */
  layer: string | null;
  nodeKind?: RulesGraphNodeKind;
};

export type RulesGraphEdge = {
  from: string;
  to: string;
  type: RulesGraphEdgeType;
  condition?: string | null;
  granularity?: EdgeGranularity;
};

export type RulesGraphDocument = {
  crVersion: string;
  nodes: RulesGraphNode[];
  edges: RulesGraphEdge[];
  byKeyword: Record<string, string[]>;
};

/**
 * @deprecated Traversal is uncapped; kept for call-site compat. Ignored by expand.
 */
export type GraphExpandBudget = {
  maxRules?: number;
  maxDepth?: number;
  maxTokens?: number;
};

/** @deprecated Ignored — expand walks the full reachable closure under follow policy. */
export const DEFAULT_GRAPH_EXPAND_BUDGET: GraphExpandBudget = {};

/** Soft cap applied by the auditor (semantic prune), not by expand. */
export const DEFAULT_AUDITOR_MAX_RELEVANT_RULES = 10;

export type DropReason = 'budget' | 'depth' | 'relevance';

export type DroppedRef = {
  ref: string;
  reason: DropReason;
};

export type ExpansionTrailEntry = {
  from: string;
  to: string;
  type: RulesGraphEdgeType;
  depth: number;
  skipped?: boolean;
  reason?: string;
};

export type GraphExpandResult = {
  ruleSet: RulesGraphNode[];
  expandedFrom: string[];
  depthReached: number;
  /** Always false — traversal no longer truncates. Kept for trace compat. */
  budgetHit: boolean;
  /** Always false for expand mechanical caps (auditor may still drop for relevance). */
  pruned: boolean;
  droppedRefs: DroppedRef[];
  reachByRef: Record<string, RuleReachKind>;
  crVersion: string;
  expansionTrail: ExpansionTrailEntry[];
  tokenEstimate: number;
};

export type GraphExpandHints = {
  queryText?: string;
  englishCanonicals?: string[];
  preferredRuleRefs?: string[];
};
