# `frontend/src/app/core/rag/hybrid-retrieve.ts`

Generated API reference. Symbols: **3**.

## Reverse call index (same-file)

- `entries` ← `reciprocalRankFusion`
- `forEach` ← `reciprocalRankFusion`
- `get` ← `hybridRetrieve`, `reciprocalRankFusion`
- `map` ← `hybridRetrieve`, `reciprocalRankFusion`
- `max` ← `hybridRetrieve`
- `push` ← `hybridRetrieve`
- `reciprocalRankFusion` ← `hybridRetrieve`
- `search` ← `hybridRetrieve`
- `set` ← `reciprocalRankFusion`
- `slice` ← `hybridRetrieve`
- `sort` ← `reciprocalRankFusion`
- `vectorTopK` ← `hybridRetrieve`

## Symbols

### `HybridChunk`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/hybrid-retrieve.ts:7`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  id: string;
  ruleRef: string;
  text: string;
  embedding: number[];
}`
- **Called by:** see module reverse index / flow diagrams

### `hybridRetrieve`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/hybrid-retrieve.ts:17`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `queryText`: `string`
  - `queryEmbedding`: `number[]`
  - `chunks`: `HybridChunk[]`
  - `topK`: `number`
  - `ruleIds`: `string[]` — (optional) default=[]
- **Returns:** `RagPassage[]`
- **Calls:** `Math.max()`, `byId.get()`, `chunks.map()`, `fused.slice()`, `lexical.search()`, `passages.push()`, `reciprocalRankFusion()`, `vectorTopK()`
- **Called by:** see module reverse index / flow diagrams

### `reciprocalRankFusion`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/hybrid-retrieve.ts:55`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `rankedLists`: `ScoredId[][]`
  - `k`: `number` — (optional) default=RRF_K
- **Returns:** `ScoredId[]`
- **Calls:** `[...scores.entries()]
    .map(([id, score]) => ({ id, score }))
    .sort()`, `[...scores.entries()]
    .map()`, `list.forEach()`, `scores.entries()`, `scores.get()`, `scores.set()`
- **Called by:** `hybridRetrieve`
