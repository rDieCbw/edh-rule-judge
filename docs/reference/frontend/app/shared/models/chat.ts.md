# `frontend/src/app/shared/models/chat.ts`

Generated API reference. Symbols: **2**.

## Reverse call index (same-file)

*(no intra-file calls recorded)*

## Symbols

### `ChatRole`
- **Kind:** type-alias
- **File:** `frontend/src/app/shared/models/chat.ts:1`
- **Export:** yes
- **Visibility:** public
- **Returns:** `'system' | 'user' | 'assistant' | 'tool'`
- **Called by:** see module reverse index / flow diagrams

### `ChatMessage`
- **Kind:** type-alias
- **File:** `frontend/src/app/shared/models/chat.ts:3`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  role: ChatRole;
  content: string;
  name?: string;
  /** Required for role=tool when feeding OpenAI-compatible tool results. */
  toolCallId?: string;
}`
- **Called by:** see module reverse index / flow diagrams
