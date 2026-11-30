# `frontend/src/app/core/rag/rules-auditor.ts`

Generated API reference. Symbols: **19**.

## Reverse call index (same-file)

- `add` ← `auditRuleCoverage`
- `buildCatalogCoverage` ← `auditRuleCoverage`
- `buildHintTokenSet` ← `auditRuleCoverage`
- `charAt` ← `refCoveredInSet`
- `classifyGranularity` ← `auditRuleCoverage`
- `collectRequiresCheckTargets` ← `auditRuleCoverage`
- `derive` ← `auditRuleCoverage`
- `deriveCoverageRegime` ← `auditRuleCoverage`, `derive`
- `filter` ← `auditRuleCoverage`, `buildCatalogCoverage`, `isComplexityClass`
- `get` ← `auditRuleCoverage`
- `has` ← `auditRuleCoverage`, `refCoveredInSet`
- `isComplexityClass` ← `auditRuleCoverage`
- `join` ← `auditRuleCoverage`
- `map` ← `auditRuleCoverage`, `buildCatalogCoverage`, `isComplexityClass`
- `push` ← `auditRuleCoverage`, `buildCatalogCoverage`
- `refCoveredInSet` ← `auditRuleCoverage`, `buildCatalogCoverage`
- `scoreNodesForAuditorPrune` ← `auditRuleCoverage`
- `set` ← `auditRuleCoverage`
- `slice` ← `auditRuleCoverage`, `isComplexityClass`
- `some` ← `auditRuleCoverage`, `isComplexityClass`, `refCoveredInSet`, `structuralContrastKeepRefs`
- `startsWith` ← `isComplexityClass`, `refCoveredInSet`
- `test` ← `refCoveredInSet`
- `toLowerCase` ← `auditRuleCoverage`, `buildCatalogCoverage`, `isComplexityClass`, `refCoveredInSet`
- `trim` ← `auditRuleCoverage`, `buildCatalogCoverage`, `refCoveredInSet`
- `wouldFollowEdge` ← `auditRuleCoverage`
- `wrap` ← `auditRuleCoverage`

## Symbols

### `AuditorCoverage`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/rules-auditor.ts:20`
- **Export:** yes
- **Visibility:** public
- **Returns:** `'complete' | 'gaps' | 'undecidable'`
- **Called by:** see module reverse index / flow diagrams

### `AuditorReason`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/rules-auditor.ts:22`
- **Export:** yes
- **Visibility:** public
- **Returns:** `| 'complete'
  | 'genuine_gap'
  | 'complexity_class'`
- **Called by:** see module reverse index / flow diagrams

### `AuditorScope`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/rules-auditor.ts:28`
- **Export:** yes
- **Visibility:** public
- **Returns:** `'local' | 'global'`
- **Called by:** see module reverse index / flow diagrams

### `CoverageRegime`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/rules-auditor.ts:34`
- **Export:** yes
- **Visibility:** public
- **Returns:** `'guaranteed' | 'best_effort' | 'insufficient'`
- **Called by:** see module reverse index / flow diagrams

### `InsufficientReason`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/rules-auditor.ts:37`
- **Export:** yes
- **Visibility:** public
- **Returns:** `'pathological_state'`
- **Called by:** see module reverse index / flow diagrams

### `DegradedReason`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/rules-auditor.ts:43`
- **Export:** yes
- **Visibility:** public
- **Returns:** `| 'parse_failure'
  | 'citation_warning'
  | 'unsupported_game_effect'
  | 'generation_truncated'`
- **Called by:** see module reverse index / flow diagrams

### `CoverageCause`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/rules-auditor.ts:50`
- **Export:** yes
- **Visibility:** public
- **Returns:** `'catalog_gap'`
- **Called by:** see module reverse index / flow diagrams

### `CatalogCoverage`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/rules-auditor.ts:52`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  applicableRequiresChecks: string[];
  present: string[];
  missing: string[];
}`
- **Called by:** see module reverse index / flow diagrams

### `CoverageDerivation`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/rules-auditor.ts:58`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  coverageRegime: CoverageRegime;
  insufficientReason?: InsufficientReason;
  coverageCause?: CoverageCause;
}`
- **Called by:** see module reverse index / flow diagrams

### `AuditorResult`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/rules-auditor.ts:64`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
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
}`
- **Called by:** see module reverse index / flow diagrams

### `AuditorPassResult`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/rules-auditor.ts:81`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  audit: AuditorResult;
  finalRuleSet: RulesGraphNode[];
  auditorDroppedRefs: DroppedRef[];
  resurrectedRefs: string[];
  requiredChecks: string[];
}`
- **Called by:** see module reverse index / flow diagrams

### `structuralContrastKeepRefs`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/rules-auditor.ts:102`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `combat`: `{
  attackers?: Array<{
    wasBlocked?: boolean;
    currentBlockerIds?: string[];
  }>;
} | null | undefined`
- **Returns:** `string[]`
- **Calls:** `attackers.some()`
- **Called by:** see module reverse index / flow diagrams

### `auditRuleCoverage`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/rules-auditor.ts:116`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `input`: `{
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
}`
- **Returns:** `AuditorPassResult`
- **Calls:** `(input.hints?.preferredRuleRefs ?? []).map()`, `(input.structuralKeepRefs ?? []).map()`, `auditorDroppedRefs.push()`, `buildCatalogCoverage()`, `buildHintTokenSet()`, `byRef.get()`, `byRef.set()`, `candidateKeys.has()`, `candidateKeysForSources.has()`, `candidates.map()`, `check.toLowerCase()`, `checkSourceKeys.add()`, `checkSourceKeys.has()`, `classifyGranularity()`, `collectRequiresCheckTargets()`, `derive()`, `deriveCoverageRegime()`, `drop.ref.toLowerCase()`, `edge.from.toLowerCase()`, `edge.to.toLowerCase()`, `g.trim()`, `gaps.map((g) => g.trim()).filter()`, `gaps.map()`, `gaps.push()`, `graphByRef.has()`, `graphByRef.set()`, `input.glossaryRuleIds.some()`, `input.unmappedKeywords?.join()`, `isComplexityClass()`, `item.node.ruleRef.toLowerCase()`, `kept.push()`, `keptKeys.add()`, `keptKeys.has()`, `n.ruleRef.toLowerCase()`, `r.toLowerCase()`, `r.trim()`, `r.trim().toLowerCase()`, `refCoveredInSet()`, `requiredChecks.map()`, `requiredKeys.has()`, `resurrectedRefs.push()`, `resurrectedRefs.some()`, `s.toLowerCase()`, `scoreNodesForAuditorPrune()`, `structuralKeys.has()`, `uniqueGaps.slice()`, `uniqueGaps.slice(0, 12).join()`, `working.map()`, `working.push()`, `workingKeys.add()`, `workingKeys.has()`, `wouldFollowEdge()`, `wrap()`
- **Called by:** see module reverse index / flow diagrams

### `derive`
- **Kind:** const-fn
- **File:** `frontend/src/app/core/rag/rules-auditor.ts:354`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `gapsList`: `string[]`
- **Returns:** `unknown`
- **Calls:** `deriveCoverageRegime()`
- **Called by:** `auditRuleCoverage`

### `buildCatalogCoverage`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/rules-auditor.ts:450`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `requiredChecks`: `string[]`
  - `finalRuleSet`: `RulesGraphNode[]`
- **Returns:** `CatalogCoverage`
- **Calls:** `finalRuleSet.map()`, `missing.push()`, `n.ruleRef.toLowerCase()`, `present.push()`, `r.trim()`, `refCoveredInSet()`, `requiredChecks.map((r) => r.trim()).filter()`, `requiredChecks.map()`
- **Called by:** `auditRuleCoverage`

### `deriveCoverageRegime`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/rules-auditor.ts:479`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `input`: `{
  gaps: string[];
  catalog: CatalogCoverage;
  pathological?: boolean;
}`
- **Returns:** `CoverageDerivation`
- **Calls:** *(none in body)*
- **Called by:** `auditRuleCoverage`, `derive`

### `wrap`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/rules-auditor.ts:499`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `audit`: `AuditorResult`
  - `finalRuleSet`: `RulesGraphNode[]`
  - `auditorDroppedRefs`: `DroppedRef[]`
  - `resurrectedRefs`: `string[]`
  - `requiredChecks`: `string[]`
- **Returns:** `AuditorPassResult`
- **Calls:** *(none in body)*
- **Called by:** `auditRuleCoverage`

### `isComplexityClass`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/rules-auditor.ts:515`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `ruleSet`: `RulesGraphNode[]`
  - `glossaryRuleIds`: `string[]`
- **Returns:** `boolean`
- **Calls:** `COMPLEXITY_PREFIXES.filter()`, `[
    ...glossaryRuleIds,
    ...ruleSet.map((n) => n.ruleRef),
  ].map()`, `prefix.slice()`, `r.startsWith()`, `r.toLowerCase()`, `refs.some()`, `ruleSet.map()`
- **Called by:** `auditRuleCoverage`

### `refCoveredInSet`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/rules-auditor.ts:530`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `seed`: `string`
  - `present`: `Set<string>`
  - `ruleSet`: `RulesGraphNode[]`
- **Returns:** `boolean`
- **Calls:** `/[a-z]/i.test()`, `n.ruleRef.toLowerCase()`, `present.has()`, `ref.charAt()`, `ref.startsWith()`, `ruleSet.some()`, `seed.trim()`, `seed.trim().toLowerCase()`
- **Called by:** `auditRuleCoverage`, `buildCatalogCoverage`
