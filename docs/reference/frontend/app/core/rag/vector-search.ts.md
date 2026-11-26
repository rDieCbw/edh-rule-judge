# `frontend/src/app/core/rag/vector-search.ts`

Generated API reference. Symbols: **3**.

## Reverse call index (same-file)

- `cosineSimilarity` ← `vectorTopK`
- `map` ← `vectorTopK`
- `max` ← `vectorTopK`
- `min` ← `cosineSimilarity`
- `slice` ← `vectorTopK`
- `sort` ← `vectorTopK`
- `sqrt` ← `cosineSimilarity`

## Symbols

### `ScoredId`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/vector-search.ts:1`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{ id: string; score: number }`
- **Called by:** see module reverse index / flow diagrams

### `cosineSimilarity`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/vector-search.ts:4`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `a`: `number[]`
  - `b`: `number[]`
- **Returns:** `number`
- **Calls:** `Math.min()`, `Math.sqrt()`
- **Called by:** `vectorTopK`

### `vectorTopK`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/vector-search.ts:20`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `query`: `number[]`
  - `vectors`: `{ id: string; embedding: number[] }[]`
  - `topK`: `number`
- **Returns:** `ScoredId[]`
- **Calls:** `Math.max()`, `cosineSimilarity()`, `scored.slice()`, `scored.sort()`, `vectors.map()`
- **Called by:** see module reverse index / flow diagrams
