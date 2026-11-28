# `frontend/src/app/core/judge/ambiguity.ts`

Generated API reference. Symbols: **3**.

## Reverse call index (same-file)

- `Boolean` ← `parseAmbiguityVsPlanResult`
- `filter` ← `parseAmbiguityVsPlanResult`
- `indexOf` ← `parseAmbiguityVsPlanResult`
- `isArray` ← `parseAmbiguityVsPlanResult`
- `lastIndexOf` ← `parseAmbiguityVsPlanResult`
- `parse` ← `parseAmbiguityVsPlanResult`
- `slice` ← `parseAmbiguityVsPlanResult`
- `trim` ← `parseAmbiguityVsPlanResult`

## Symbols

### `AmbiguityAnalysis`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/judge/ambiguity.ts:1`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  needsClarify: boolean;
  /** Canonical clarifying questions in English — localized by the LLM. */
  questions: string[];
  /** Canonical assumptions in English — localized/restated by the LLM. */
  assumptions: string[];
  missingSlots?: string[];
}`
- **Called by:** see module reverse index / flow diagrams

### `ambiguityFromClassify`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/ambiguity.ts:11`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `input`: `{
  needsClarify: boolean;
  questions: string[];
  assumptions: string[];
}`
- **Returns:** `AmbiguityAnalysis`
- **Calls:** *(none in body)*
- **Called by:** see module reverse index / flow diagrams

### `parseAmbiguityVsPlanResult`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/ambiguity.ts:24`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `raw`: `string`
- **Returns:** `AmbiguityAnalysis`
- **Calls:** `Array.isArray()`, `Boolean()`, `JSON.parse()`, `parsed.assumptions.filter()`, `parsed.missingSlots.filter()`, `parsed.questions.filter()`, `raw.trim()`, `trimmed.indexOf()`, `trimmed.lastIndexOf()`, `trimmed.slice()`
- **Called by:** see module reverse index / flow diagrams
