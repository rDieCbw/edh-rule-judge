# `frontend/src/app/core/ai/citation-validate.ts`

Generated API reference. Symbols: **4**.

## Reverse call index (same-file)

- `add` ← `dedupeCites`
- `buildHintTokenSet` ← `validateCitationsByTier`
- `citationToRuleId` ← `dedupeCites`, `validateCitationsByTier`
- `dedupeCites` ← `validateCitationsByTier`
- `find` ← `validateCitationsByTier`
- `get` ← `validateCitationsByTier`
- `has` ← `dedupeCites`
- `map` ← `validateCitationsByTier`
- `partitionRuleTiers` ← `validateCitationsByTier`
- `push` ← `dedupeCites`, `validateCitationsByTier`
- `replace` ← `citationToRuleId`
- `some` ← `validateCitationsByTier`
- `startsWith` ← `validateCitationsByTier`
- `tokenOverlap` ← `validateCitationsByTier`
- `toLowerCase` ← `dedupeCites`, `validateCitationsByTier`
- `trim` ← `citationToRuleId`

## Symbols

### `CitationTierResult`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/citation-validate.ts:10`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  citations: string[];
  rejected: string[];
  coreRefs: string[];
  peripheralRefs: string[];
  citationWarning: string | null;
}`
- **Called by:** see module reverse index / flow diagrams

### `citationToRuleId`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/citation-validate.ts:18`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `cite`: `string`
- **Returns:** `string`
- **Calls:** `cite.replace()`, `cite.replace(/^\{?\s*CR\s+/i, '').replace()`, `cite.replace(/^\{?\s*CR\s+/i, '').replace(/\s*\}?$/, '').trim()`
- **Called by:** `validateCitationsByTier`, `dedupeCites`

### `validateCitationsByTier`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/citation-validate.ts:27`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `input`: `{
  citations: string[];
  seeds: string[];
  ruleSet: RulesGraphNode[];
  reachByRef?: Record<string, RuleReachKind>;
  hints?: GraphExpandHints;
}`
- **Returns:** `CitationTierResult`
- **Calls:** `(input.hints?.preferredRuleRefs ?? []).some()`, `[...core, ...peripheral].find()`, `[...core].some()`, `[...peripheral].some()`, `buildHintTokenSet()`, `byRef.get()`, `citationToRuleId()`, `citationToRuleId(c).toLowerCase()`, `cite.startsWith()`, `dedupeCites()`, `id.toLowerCase()`, `input.ruleSet.map()`, `kept.push()`, `n.ruleRef.toLowerCase()`, `p.toLowerCase()`, `partitionRuleTiers()`, `r.toLowerCase()`, `rejected.push()`, `tokenOverlap()`, `uniqueKept.some()`
- **Called by:** see module reverse index / flow diagrams

### `dedupeCites`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/citation-validate.ts:102`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `cites`: `string[]`
- **Returns:** `string[]`
- **Calls:** `citationToRuleId()`, `id.toLowerCase()`, `out.push()`, `seen.add()`, `seen.has()`
- **Called by:** `validateCitationsByTier`
