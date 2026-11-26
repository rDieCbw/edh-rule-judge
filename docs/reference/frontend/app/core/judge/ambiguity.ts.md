# `frontend/src/app/core/judge/ambiguity.ts`

Generated API reference. Symbols: **2**.

## Reverse call index (same-file)

*(no intra-file calls recorded)*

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
}`
- **Called by:** see module reverse index / flow diagrams

### `ambiguityFromClassify`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/ambiguity.ts:10`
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
