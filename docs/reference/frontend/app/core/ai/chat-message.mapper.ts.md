# `frontend/src/app/core/ai/chat-message.mapper.ts`

Generated API reference. Symbols: **2**.

## Reverse call index (same-file)

- `map` ← `toOpenAiChatMessages`

## Symbols

### `OpenAiChatMessage`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/chat-message.mapper.ts:3`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
  name?: string;
  tool_call_id?: string;
}`
- **Called by:** see module reverse index / flow diagrams

### `toOpenAiChatMessages`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/chat-message.mapper.ts:10`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `messages`: `ChatMessage[]`
- **Returns:** `OpenAiChatMessage[]`
- **Calls:** `messages.map()`
- **Called by:** see module reverse index / flow diagrams
