export type RulesGraphEdgeType =
  | 'PART_OF'
  | 'REFERENCES'
  | 'OVERRIDES'
  | 'APPLIES_IN_LAYER';

export type EdgeGranularity = 'rule' | 'section';

export type RulesGraphNodeKind = 'section' | 'keyword' | 'rule';

/** How a node entered the closure (structural tier — not domain content). */
export type RuleReachKind = 'seed' | 'part_of' | 'ref_from_seed' | 'ref_peripheral';

export type RulesGraphNode = {
  ruleRef: string;
  text: string;
  parentRef: string | null;
  subrules: string[];
  references: string[];
  overrides: string[];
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

export type GraphExpandBudget = {
  maxRules: number;
  maxDepth: number;
  maxTokens: number;
  /** Soft cap after relevance scoring (default 10). */
  maxRelevantRules?: number;
};

export const DEFAULT_GRAPH_EXPAND_BUDGET: GraphExpandBudget = {
  maxRules: 40,
  maxDepth: 3,
  maxTokens: 8000,
  maxRelevantRules: 10,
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
  budgetHit: boolean;
  pruned: boolean;
  relevancePruned: boolean;
  droppedRefs: string[];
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
