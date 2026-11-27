# `frontend/src/app/core/rag/rules-auditor.ts`

Generated API reference. Symbols: **6**.

## Reverse call index (same-file)

- `charAt` ← `seedCovered`
- `filter` ← `auditRuleCoverage`, `isComplexityClass`
- `has` ← `auditRuleCoverage`, `seedCovered`
- `isComplexityClass` ← `auditRuleCoverage`
- `join` ← `auditRuleCoverage`
- `map` ← `auditRuleCoverage`, `isComplexityClass`
- `push` ← `auditRuleCoverage`
- `seedCovered` ← `auditRuleCoverage`
- `slice` ← `auditRuleCoverage`, `isComplexityClass`
- `some` ← `isComplexityClass`, `seedCovered`
- `startsWith` ← `isComplexityClass`, `seedCovered`
- `test` ← `auditRuleCoverage`, `seedCovered`
- `toLowerCase` ← `auditRuleCoverage`, `isComplexityClass`, `seedCovered`
- `trim` ← `auditRuleCoverage`, `seedCovered`

## Symbols

### `AuditorCoverage`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/rules-auditor.ts:3`
- **Export:** yes
- **Visibility:** public
- **Returns:** `'complete' | 'gaps' | 'undecidable'`
- **Called by:** see module reverse index / flow diagrams

### `AuditorReason`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/rules-auditor.ts:5`
- **Export:** yes
- **Visibility:** public
- **Returns:** `| 'complete'
  | 'genuine_gap'
  | 'budget_pruned'
  | 'complexity_class'`
- **Called by:** see module reverse index / flow diagrams

### `AuditorResult`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/rules-auditor.ts:11`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  coverage: AuditorCoverage;
  gaps: string[];
  round: number;
  decision: string;
  reason: AuditorReason;
  regime: 'local' | 'global';
}`
- **Called by:** see module reverse index / flow diagrams

### `auditRuleCoverage`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/rules-auditor.ts:27`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `input`: `{
  ruleSet: RulesGraphNode[];
  glossaryRuleIds: string[];
  budgetHit: boolean;
  pruned?: boolean;
  round: number;
  unmappedKeywords?: string[];
}`
- **Returns:** `AuditorResult`
- **Calls:** `/^\d{3}$/.test()`, `g.trim()`, `gaps.map((g) => g.trim()).filter()`, `gaps.map()`, `gaps.push()`, `input.ruleSet.map()`, `input.unmappedKeywords?.join()`, `isComplexityClass()`, `n.ruleRef.toLowerCase()`, `present.has()`, `ref.toLowerCase()`, `ref.trim()`, `seedCovered()`, `uniqueGaps.slice()`, `uniqueGaps.slice(0, 12).join()`
- **Called by:** see module reverse index / flow diagrams

### `isComplexityClass`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/rules-auditor.ts:116`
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

### `seedCovered`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/rules-auditor.ts:131`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `seed`: `string`
  - `present`: `Set<string>`
  - `ruleSet`: `RulesGraphNode[]`
- **Returns:** `boolean`
- **Calls:** `/[a-z]/i.test()`, `n.ruleRef.toLowerCase()`, `present.has()`, `ref.charAt()`, `ref.startsWith()`, `ruleSet.some()`, `seed.trim()`, `seed.trim().toLowerCase()`
- **Called by:** `auditRuleCoverage`
