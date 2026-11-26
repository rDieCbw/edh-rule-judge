# `frontend/src/app/core/judge/source-plan.ts`

Generated API reference. Symbols: **2**.

## Reverse call index (same-file)

- `filter` ← `intersectToolAllowlist`
- `has` ← `intersectToolAllowlist`

## Symbols

### `SourceKind`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/judge/source-plan.ts:9`
- **Export:** yes
- **Visibility:** public
- **Returns:** `(typeof SOURCE_PRIORITY)[number]`
- **Called by:** see module reverse index / flow diagrams

### `intersectToolAllowlist`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/source-plan.ts:15`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `requested`: `string[]`
  - `inventory`: `string[]`
- **Returns:** `string[]`
- **Calls:** `available.has()`, `requested.filter()`
- **Called by:** see module reverse index / flow diagrams
