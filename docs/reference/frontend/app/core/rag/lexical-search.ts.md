# `frontend/src/app/core/rag/lexical-search.ts`

Generated API reference. Symbols: **6**.

## Reverse call index (same-file)

- `charAt` ← `ruleRefMatchesBoost`
- `filter` ← `LexicalIndex.search`
- `get` ← `LexicalIndex.constructor`, `LexicalIndex.search`
- `has` ← `ruleRefMatchesBoost`
- `log` ← `LexicalIndex.search`
- `map` ← `LexicalIndex.search`
- `match` ← `tokenize`
- `max` ← `LexicalIndex.search`
- `push` ← `LexicalIndex.constructor`, `LexicalIndex.search`
- `reduce` ← `LexicalIndex.constructor`
- `ruleRefMatchesBoost` ← `LexicalIndex.search`
- `set` ← `LexicalIndex.constructor`
- `slice` ← `LexicalIndex.search`
- `sort` ← `LexicalIndex.search`
- `startsWith` ← `ruleRefMatchesBoost`
- `test` ← `ruleRefMatchesBoost`
- `tokenize` ← `LexicalIndex.constructor`, `LexicalIndex.search`
- `toLowerCase` ← `LexicalIndex.search`, `ruleRefMatchesBoost`, `tokenize`
- `trim` ← `LexicalIndex.search`, `ruleRefMatchesBoost`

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
- **Calls:** `Math.log()`, `Math.max()`, `doc.tf.get()`, `id.trim()`, `id.trim().toLowerCase()`, `ruleIds.map((id) => id.trim().toLowerCase()).filter()`, `ruleIds.map()`, `ruleRefMatchesBoost()`, `scored.push()`, `scored.slice()`, `scored.sort()`, `this.df.get()`, `tokenize()`
- **Called by:** see module reverse index / flow diagrams

### `ruleRefMatchesBoost`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/lexical-search.ts:101`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `ruleRef`: `string`
  - `boostIds`: `ReadonlySet<string>`
- **Returns:** `boolean`
- **Calls:** `/[a-z]/i.test()`, `boostIds.has()`, `ref.charAt()`, `ref.startsWith()`, `ruleRef.trim()`, `ruleRef.trim().toLowerCase()`
- **Called by:** `LexicalIndex.search`
