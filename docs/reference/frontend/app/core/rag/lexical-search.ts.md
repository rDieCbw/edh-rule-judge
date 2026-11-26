# `frontend/src/app/core/rag/lexical-search.ts`

Generated API reference. Symbols: **5**.

## Reverse call index (same-file)

- `filter` ← `LexicalIndex.search`
- `get` ← `LexicalIndex.constructor`, `LexicalIndex.search`
- `has` ← `LexicalIndex.search`
- `log` ← `LexicalIndex.search`
- `map` ← `LexicalIndex.search`
- `match` ← `tokenize`
- `max` ← `LexicalIndex.search`
- `push` ← `LexicalIndex.constructor`, `LexicalIndex.search`
- `reduce` ← `LexicalIndex.constructor`
- `set` ← `LexicalIndex.constructor`
- `slice` ← `LexicalIndex.search`
- `sort` ← `LexicalIndex.search`
- `tokenize` ← `LexicalIndex.constructor`, `LexicalIndex.search`
- `toLowerCase` ← `LexicalIndex.search`, `tokenize`
- `trim` ← `LexicalIndex.search`

## Symbols

### `tokenize`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/lexical-search.ts:7`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `text`: `string`
- **Returns:** `string[]`
- **Calls:** `lower.match()`, `text.toLowerCase()`
- **Called by:** `LexicalIndex.constructor`, `LexicalIndex.search`

### `LexDoc`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/lexical-search.ts:13`
- **Export:** no
- **Visibility:** public
- **Returns:** `{
  id: string;
  ruleRef: string;
  tokens: string[];
  tf: Map<string, number>;
}`
- **Called by:** see module reverse index / flow diagrams

### `LexicalIndex`
- **Kind:** class
- **File:** `frontend/src/app/core/rag/lexical-search.ts:24`
- **Export:** yes
- **Visibility:** public
- **Called by:** see module reverse index / flow diagrams

### `LexicalIndex.constructor`
- **Kind:** constructor
- **File:** `frontend/src/app/core/rag/lexical-search.ts:29`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `chunks`: `{ id: string; ruleRef: string; text: string }[]`
- **Returns:** `unknown`
- **Calls:** `tf.get()`, `tf.set()`, `this.df.get()`, `this.df.set()`, `this.docs.push()`, `this.docs.reduce()`, `tokenize()`
- **Called by:** see module reverse index / flow diagrams

### `LexicalIndex.search`
- **Kind:** method
- **File:** `frontend/src/app/core/rag/lexical-search.ts:54`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `query`: `string`
  - `topK`: `number`
  - `ruleIds`: `string[]` — (optional) default=[]
- **Returns:** `ScoredId[]`
- **Calls:** `Math.log()`, `Math.max()`, `boostIds.has()`, `doc.ruleRef.toLowerCase()`, `doc.tf.get()`, `id.trim()`, `id.trim().toLowerCase()`, `ruleIds.map((id) => id.trim().toLowerCase()).filter()`, `ruleIds.map()`, `scored.push()`, `scored.slice()`, `scored.sort()`, `this.df.get()`, `tokenize()`
- **Called by:** see module reverse index / flow diagrams
