# `frontend/src/app/core/mcp/local-tools/search-local-rules.ts`

Generated API reference. Symbols: **3**.

## Reverse call index (same-file)

- `filter` ← `executeSearchLocalRules`
- `retrieve` ← `executeSearchLocalRules`
- `startsWith` ← `executeSearchLocalRules`
- `toLowerCase` ← `executeSearchLocalRules`

## Symbols

### `SearchLocalRulesArgs`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/mcp/local-tools/search-local-rules.ts:4`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  query: string;
  rule_number?: string;
  section?: string;
}`
- **Called by:** see module reverse index / flow diagrams

### `SearchLocalRulesResult`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/mcp/local-tools/search-local-rules.ts:10`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  passages: RagPassage[];
  count: number;
}`
- **Called by:** see module reverse index / flow diagrams

### `executeSearchLocalRules`
- **Kind:** function
- **File:** `frontend/src/app/core/mcp/local-tools/search-local-rules.ts:18`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `rag`: `LocalRagEnginePort`
  - `args`: `SearchLocalRulesArgs`
- **Returns:** `Promise<SearchLocalRulesResult>`
- **Calls:** `(p.ruleRef ?? p.id).toLowerCase()`, `(p.ruleRef ?? p.id).toLowerCase().startsWith()`, `args.rule_number.toLowerCase()`, `args.section.toLowerCase()`, `passages.filter()`, `rag.retrieve()`, `ref.startsWith()`
- **Called by:** see module reverse index / flow diagrams
