# `frontend/src/app/core/rag/rules-chunker.ts`

Generated API reference. Symbols: **3**.

## Reverse call index (same-file)

- `filter` ← `chunkComprehensiveRules`
- `formatRuleEmbedText` ← `toChunk`
- `join` ← `formatRuleEmbedText`
- `map` ← `chunkComprehensiveRules`
- `push` ← `formatRuleEmbedText`
- `toChunk` ← `chunkComprehensiveRules`

## Symbols

### `chunkComprehensiveRules`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/rules-chunker.ts:11`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `document`: `ComprehensiveRulesDocument`
  - `modelId`: `string`
- **Returns:** `StoredRagChunk[]`
- **Calls:** `document.rules
    .filter((rule) => rule.depth >= MIN_DEPTH)
    .map()`, `document.rules
    .filter()`, `toChunk()`
- **Called by:** see module reverse index / flow diagrams

### `formatRuleEmbedText`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/rules-chunker.ts:23`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `rule`: `RuleEntry`
- **Returns:** `string`
- **Calls:** `parts.join()`, `parts.push()`
- **Called by:** `toChunk`

### `toChunk`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/rules-chunker.ts:31`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `rule`: `RuleEntry`
  - `corpusId`: `string`
  - `corpusVersion`: `string`
  - `modelId`: `string`
- **Returns:** `StoredRagChunk`
- **Calls:** `formatRuleEmbedText()`
- **Called by:** `chunkComprehensiveRules`
