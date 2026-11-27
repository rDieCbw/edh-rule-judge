# `frontend/src/app/features/chat/utils/split-assistant-message.ts`

Generated API reference. Symbols: **2**.

## Reverse call index (same-file)

- `match` ← `splitAssistantMessage`
- `slice` ← `splitAssistantMessage`
- `trim` ← `splitAssistantMessage`

## Symbols

### `SplitAssistantMessage`
- **Kind:** type-alias
- **File:** `frontend/src/app/features/chat/utils/split-assistant-message.ts:5`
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
- **File:** `frontend/src/app/features/chat/utils/split-assistant-message.ts:16`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `text`: `string`
  - `options`: `{ streaming?: boolean }` — (optional) default={}
- **Returns:** `SplitAssistantMessage`
- **Calls:** `raw.match()`, `raw.slice()`, `raw.slice(0, match.index).trim()`, `raw.slice(match.index).trim()`, `raw.trim()`
- **Called by:** see module reverse index / flow diagrams
