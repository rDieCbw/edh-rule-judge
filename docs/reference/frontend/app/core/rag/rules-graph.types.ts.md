# `frontend/src/app/core/rag/rules-graph.types.ts`

Generated API reference. Symbols: **11**.

## Reverse call index (same-file)

*(no intra-file calls recorded)*

## Symbols

### `RulesGraphEdgeType`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/rules-graph.types.ts:1`
- **Export:** yes
- **Visibility:** public
- **Returns:** `| 'PART_OF'
  | 'REFERENCES'
  | 'OVERRIDES'
  | 'APPLIES_IN_LAYER'`
- **Called by:** see module reverse index / flow diagrams

### `EdgeGranularity`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/rules-graph.types.ts:7`
- **Export:** yes
- **Visibility:** public
- **Returns:** `'rule' | 'section'`
- **Called by:** see module reverse index / flow diagrams

### `RulesGraphNodeKind`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/rules-graph.types.ts:9`
- **Export:** yes
- **Visibility:** public
- **Returns:** `'section' | 'keyword' | 'rule'`
- **Called by:** see module reverse index / flow diagrams

### `RuleReachKind`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/rules-graph.types.ts:12`
- **Export:** yes
- **Visibility:** public
- **Returns:** `'seed' | 'part_of' | 'ref_from_seed' | 'ref_peripheral'`
- **Called by:** see module reverse index / flow diagrams

### `RulesGraphNode`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/rules-graph.types.ts:14`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  ruleRef: string;
  text: string;
  parentRef: string | null;
  subrules: string[];
  references: string[];
  overrides: string[];
  layer: string | null;
  nodeKind?: RulesGraphNodeKind;
}`
- **Called by:** see module reverse index / flow diagrams

### `RulesGraphEdge`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/rules-graph.types.ts:25`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  from: string;
  to: string;
  type: RulesGraphEdgeType;
  condition?: string | null;
  granularity?: EdgeGranularity;
}`
- **Called by:** see module reverse index / flow diagrams

### `RulesGraphDocument`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/rules-graph.types.ts:33`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  crVersion: string;
  nodes: RulesGraphNode[];
  edges: RulesGraphEdge[];
  byKeyword: Record<string, string[]>;
}`
- **Called by:** see module reverse index / flow diagrams

### `GraphExpandBudget`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/rules-graph.types.ts:40`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  maxRules: number;
  maxDepth: number;
  maxTokens: number;
  /** Soft cap after relevance scoring (default 10). */
  maxRelevantRules?: number;
}`
- **Called by:** see module reverse index / flow diagrams

### `ExpansionTrailEntry`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/rules-graph.types.ts:55`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  from: string;
  to: string;
  type: RulesGraphEdgeType;
  depth: number;
  skipped?: boolean;
  reason?: string;
}`
- **Called by:** see module reverse index / flow diagrams

### `GraphExpandResult`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/rules-graph.types.ts:64`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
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
}`
- **Called by:** see module reverse index / flow diagrams

### `GraphExpandHints`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/rules-graph.types.ts:78`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  queryText?: string;
  englishCanonicals?: string[];
  preferredRuleRefs?: string[];
}`
- **Called by:** see module reverse index / flow diagrams
