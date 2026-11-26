# `frontend/src/app/core/rag/passages-prompt.ts`

Generated API reference. Symbols: **2**.

## Reverse call index (same-file)

- `join` ← `passagesToSystemMessage`
- `map` ← `passagesToSystemMessage`

## Symbols

### `mergeSystemWithPassages`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/passages-prompt.ts:7`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `judgePrompt`: `string`
  - `passagesContent`: `string`
- **Returns:** `string`
- **Calls:** *(none in body)*
- **Called by:** see module reverse index / flow diagrams

### `passagesToSystemMessage`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/passages-prompt.ts:17`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `passages`: `RagPassage[]`
- **Returns:** `ChatMessage`
- **Calls:** `lines.join()`, `passages.map()`
- **Called by:** see module reverse index / flow diagrams
