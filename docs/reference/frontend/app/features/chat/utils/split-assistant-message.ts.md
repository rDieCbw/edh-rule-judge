# `frontend/src/app/features/chat/utils/split-assistant-message.ts`

Generated API reference. Symbols: **2**.

## Reverse call index (same-file)

- `filter` ← `splitAssistantMessage`
- `join` ← `splitAssistantMessage`
- `match` ← `splitAssistantMessage`
- `push` ← `splitAssistantMessage`
- `replace` ← `splitAssistantMessage`
- `slice` ← `splitAssistantMessage`
- `trim` ← `splitAssistantMessage`

## Symbols

### `SplitAssistantMessage`
- **Kind:** type-alias
- **File:** `frontend/src/app/features/chat/utils/split-assistant-message.ts:7`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  /** Model preamble / chain-of-thought before structured sections. */
  thinking: string | null;
  /** Visible answer body (from first structured heading, or full text). */
  answer: string;
}`
- **Called by:** see module reverse index / flow diagrams

### `splitAssistantMessage`
- **Kind:** function
- **File:** `frontend/src/app/features/chat/utils/split-assistant-message.ts:19`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `text`: `string`
  - `options`: `{ streaming?: boolean }` — (optional) default={}
- **Returns:** `SplitAssistantMessage`
- **Calls:** `(body ?? '').trim()`, `[...thinkParts, preamble].filter()`, `[...thinkParts, preamble].filter(Boolean).join()`, `[...thinkParts, withoutThink].filter()`, `[...thinkParts, withoutThink].filter(Boolean).join()`, `raw.trim()`, `thinkParts.join()`, `thinkParts.push()`, `trimmed.replace()`, `withoutThink.match()`, `withoutThink.slice()`, `withoutThink.slice(0, match.index).trim()`, `withoutThink.slice(match.index).trim()`, `withoutThink.trim()`
- **Called by:** see module reverse index / flow diagrams
