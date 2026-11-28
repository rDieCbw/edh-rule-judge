# `frontend/src/app/core/rag/rules-graph.types.ts`

Generated API reference. Symbols: **13**.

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
  | 'APPLIES_IN_LAYER'
  | 'REQUIRES_CHECK'`
- **Called by:** see module reverse index / flow diagrams

### `EdgeGranularity`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/rules-graph.types.ts:8`
- **Export:** yes
- **Visibility:** public
- **Returns:** `'rule' | 'section'`
- **Called by:** see module reverse index / flow diagrams

### `RulesGraphNodeKind`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/rules-graph.types.ts:10`
- **Export:** yes
- **Visibility:** public
- **Returns:** `'section' | 'keyword' | 'rule' | 'subrule'`
- **Called by:** see module reverse index / flow diagrams

### `RuleReachKind`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/rules-graph.types.ts:13`
- **Export:** yes
- **Visibility:** public
- **Returns:** `| 'seed'
  | 'part_of'
  | 'ref_from_seed'
  | 'ref_peripheral'
  | 'requires_check'`
- **Called by:** see module reverse index / flow diagrams

### `RulesGraphNode`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/rules-graph.types.ts:20`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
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
}`
- **Called by:** see module reverse index / flow diagrams

### `RulesGraphEdge`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/rules-graph.types.ts:34`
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
- **File:** `frontend/src/app/core/rag/rules-graph.types.ts:42`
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
- **File:** `frontend/src/app/core/rag/rules-graph.types.ts:52`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  maxRules?: number;
  maxDepth?: number;
  maxTokens?: number;
}`
- **Called by:** see module reverse index / flow diagrams

### `DropReason`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/rules-graph.types.ts:64`
- **Export:** yes
- **Visibility:** public
- **Returns:** `'budget' | 'depth' | 'relevance'`
- **Called by:** see module reverse index / flow diagrams

### `DroppedRef`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/rules-graph.types.ts:66`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  ref: string;
  reason: DropReason;
}`
- **Called by:** see module reverse index / flow diagrams

### `ExpansionTrailEntry`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/rules-graph.types.ts:71`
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
- **File:** `frontend/src/app/core/rag/rules-graph.types.ts:80`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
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
}`
- **Called by:** see module reverse index / flow diagrams

### `GraphExpandHints`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/rules-graph.types.ts:95`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  queryText?: string;
  englishCanonicals?: string[];
  preferredRuleRefs?: string[];
}`
- **Called by:** see module reverse index / flow diagrams
