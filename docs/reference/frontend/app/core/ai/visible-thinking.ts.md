# `frontend/src/app/core/ai/visible-thinking.ts`

Generated API reference. Symbols: **5**.

## Reverse call index (same-file)

- `filter` ← `chunkMarkdownForReveal`
- `flush` ← `chunkMarkdownForReveal`
- `lastIndexOf` ← `pushWordChunks`
- `push` ← `chunkMarkdownForReveal`, `flush`, `pushWordChunks`
- `pushWordChunks` ← `chunkMarkdownForReveal`
- `replace` ← `stripStructuredAnswerHeadings`
- `setTimeout` ← `delayMs`
- `slice` ← `pushWordChunks`
- `split` ← `chunkMarkdownForReveal`
- `test` ← `chunkMarkdownForReveal`

## Symbols

### `stripStructuredAnswerHeadings`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/visible-thinking.ts:18`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `text`: `string`
- **Returns:** `string`
- **Calls:** `(text ?? '').replace()`
- **Called by:** see module reverse index / flow diagrams

### `delayMs`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/visible-thinking.ts:27`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `ms`: `number`
- **Returns:** `Promise<void>`
- **Calls:** `setTimeout()`
- **Called by:** see module reverse index / flow diagrams

### `pushWordChunks`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/visible-thinking.ts:33`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `chunks`: `string[]`
  - `line`: `string`
  - `chunkChars`: `number`
- **Returns:** `void`
- **Calls:** `chunks.push()`, `line.slice()`, `window.lastIndexOf()`
- **Called by:** `chunkMarkdownForReveal`

### `chunkMarkdownForReveal`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/visible-thinking.ts:59`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `text`: `string`
  - `chunkChars`: `number` — (optional) default=ANSWER_REVEAL_CHUNK_CHARS
- **Returns:** `string[]`
- **Calls:** `/^\s*##\s/.test()`, `chunks.filter()`, `chunks.push()`, `flush()`, `pushWordChunks()`, `raw.split()`
- **Called by:** see module reverse index / flow diagrams

### `flush`
- **Kind:** const-fn
- **File:** `frontend/src/app/core/ai/visible-thinking.ts:75`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `void`
- **Calls:** `chunks.push()`
- **Called by:** `chunkMarkdownForReveal`
