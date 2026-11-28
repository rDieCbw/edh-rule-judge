# `frontend/src/app/core/ai/citation-validate.ts`

Generated API reference. Symbols: **5**.

## Reverse call index (same-file)

- `add` ← `dedupeCites`
- `buildHintTokenSet` ← `validateCitationsByTier`
- `citationToRuleId` ← `dedupeCites`, `validateCitationsByTier`
- `dedupeCites` ← `validateCitationsByTier`
- `entries` ← `validateCitationsByTier`
- `every` ← `validateCitationsByTier`
- `filter` ← `isHeaderOnlyRule`, `validateCitationsByTier`
- `find` ← `validateCitationsByTier`
- `get` ← `validateCitationsByTier`
- `has` ← `dedupeCites`
- `isHeaderOnlyRule` ← `validateCitationsByTier`
- `map` ← `validateCitationsByTier`
- `partitionRuleTiers` ← `validateCitationsByTier`
- `push` ← `dedupeCites`, `validateCitationsByTier`
- `refCoveredInSet` ← `validateCitationsByTier`
- `replace` ← `citationToRuleId`
- `some` ← `validateCitationsByTier`
- `split` ← `isHeaderOnlyRule`
- `startsWith` ← `validateCitationsByTier`
- `test` ← `isHeaderOnlyRule`
- `tokenOverlap` ← `validateCitationsByTier`
- `toLowerCase` ← `dedupeCites`, `validateCitationsByTier`
- `trim` ← `citationToRuleId`, `isHeaderOnlyRule`

## Symbols

### `CitationTierResult`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/citation-validate.ts:11`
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
- **File:** `frontend/src/app/core/ai/citation-validate.ts:19`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `cite`: `string`
- **Returns:** `string`
- **Calls:** `cite.replace()`, `cite.replace(/^\{?\s*CR\s+/i, '').replace()`, `cite.replace(/^\{?\s*CR\s+/i, '').replace(/\s*\}?$/, '').trim()`
- **Called by:** `validateCitationsByTier`, `dedupeCites`

### `validateCitationsByTier`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/citation-validate.ts:28`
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
- **Calls:** `(input.hints?.preferredRuleRefs ?? []).some()`, `Object.entries()`, `Object.entries(input.reachByRef ?? {})
    .filter(([, kind]) => kind === 'requires_check')
    .map()`, `Object.entries(input.reachByRef ?? {})
    .filter()`, `[...core, ...peripheral].find()`, `[...core].some()`, `[...peripheral].some()`, `buildHintTokenSet()`, `byRef.get()`, `citationToRuleId()`, `citationToRuleId(c).toLowerCase()`, `cite.startsWith()`, `citedIds.map()`, `dedupeCites()`, `id.toLowerCase()`, `input.ruleSet.map()`, `isHeaderOnlyRule()`, `kept.push()`, `n.ruleRef.toLowerCase()`, `p.toLowerCase()`, `partitionRuleTiers()`, `r.toLowerCase()`, `refCoveredInSet()`, `rejected.push()`, `requiredCheckRefs.every()`, `ruleRef.toLowerCase()`, `tokenOverlap()`, `uniqueKept.map()`, `uniqueKept.some()`
- **Called by:** see module reverse index / flow diagrams

### `isHeaderOnlyRule`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/citation-validate.ts:135`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `text`: `string`
- **Returns:** `boolean`
- **Calls:** `/[.?!]/.test()`, `text.trim()`, `trimmed.split()`, `trimmed.split(/\s+/).filter()`
- **Called by:** `validateCitationsByTier`

### `dedupeCites`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/citation-validate.ts:145`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `cites`: `string[]`
- **Returns:** `string[]`
- **Calls:** `citationToRuleId()`, `id.toLowerCase()`, `out.push()`, `seen.add()`, `seen.has()`
- **Called by:** `validateCitationsByTier`
