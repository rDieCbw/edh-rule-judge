# `frontend/src/app/core/rag/entity-resolution.ts`

Generated API reference. Symbols: **3**.

## Reverse call index (same-file)

- `add` ← `resolveEntityBuckets`, `uniqueLower`
- `filter` ← `resolveEntityBuckets`
- `has` ← `uniqueLower`
- `includes` ← `resolveEntityBuckets`
- `push` ← `resolveEntityBuckets`, `uniqueLower`
- `some` ← `resolveEntityBuckets`
- `toLowerCase` ← `resolveEntityBuckets`, `uniqueLower`
- `trim` ← `resolveEntityBuckets`, `uniqueLower`
- `uniqueLower` ← `resolveEntityBuckets`

## Symbols

### `EntityDecomposition`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/entity-resolution.ts:1`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  phrase: string;
  resolvedAs: 'descriptive' | 'card_name' | 'keyword';
  matchedKeywords: string[];
}`
- **Called by:** see module reverse index / flow diagrams

### `resolveEntityBuckets`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/entity-resolution.ts:11`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `input`: `{
  cardNames: string[];
  keywordPhrases: string[];
  abilityPhrases: string[];
}`
- **Returns:** `{
  decompositions: EntityDecomposition[];
  cardNamesForLookup: string[];
  keywordsToEnsure: string[];
}`
- **Calls:** `cardNamesForLookup.push()`, `decompositions.push()`, `decompositions.some()`, `keywordPool.filter()`, `keywordsToEnsure.add()`, `lower.includes()`, `phrase.trim()`, `phrase.trim().toLowerCase()`, `uniqueLower()`
- **Called by:** see module reverse index / flow diagrams

### `uniqueLower`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/entity-resolution.ts:73`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `values`: `string[]`
- **Returns:** `string[]`
- **Calls:** `out.push()`, `seen.add()`, `seen.has()`, `value.trim()`, `value.trim().toLowerCase()`
- **Called by:** `resolveEntityBuckets`
