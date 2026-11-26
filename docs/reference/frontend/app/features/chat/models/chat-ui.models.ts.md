# `frontend/src/app/features/chat/models/chat-ui.models.ts`

Generated API reference. Symbols: **6**.

## Reverse call index (same-file)

*(no intra-file calls recorded)*

## Symbols

### `ChatPhase`
- **Kind:** type-alias
- **File:** `frontend/src/app/features/chat/models/chat-ui.models.ts:3`
- **Export:** yes
- **Visibility:** public
- **Returns:** `| 'idle'
  | 'classifying'
  | 'retrieving'
  | 'tooling'
  | 'generating'
  | 'done'
  | 'error'`
- **Called by:** see module reverse index / flow diagrams

### `CardPreviewData`
- **Kind:** type-alias
- **File:** `frontend/src/app/features/chat/models/chat-ui.models.ts:12`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  id?: string;
  name: string;
  manaCost?: string;
  typeLine?: string;
  oracleText?: string;
}`
- **Called by:** see module reverse index / flow diagrams

### `ToolChipData`
- **Kind:** type-alias
- **File:** `frontend/src/app/features/chat/models/chat-ui.models.ts:20`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  name: string;
  ok: boolean | null;
  args?: Record<string, unknown>;
}`
- **Called by:** see module reverse index / flow diagrams

### `TimelineUserMessage`
- **Kind:** type-alias
- **File:** `frontend/src/app/features/chat/models/chat-ui.models.ts:26`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  kind: 'user';
  id: string;
  text: string;
}`
- **Called by:** see module reverse index / flow diagrams

### `TimelineAssistantMessage`
- **Kind:** type-alias
- **File:** `frontend/src/app/features/chat/models/chat-ui.models.ts:32`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  kind: 'assistant';
  id: string;
  text: string;
  citations: string[];
  cards: CardPreviewData[];
  tools: ToolChipData[];
  streaming: boolean;
  trace?: TurnTrace | null;
}`
- **Called by:** see module reverse index / flow diagrams

### `TimelineItem`
- **Kind:** type-alias
- **File:** `frontend/src/app/features/chat/models/chat-ui.models.ts:43`
- **Export:** yes
- **Visibility:** public
- **Returns:** `TimelineUserMessage | TimelineAssistantMessage`
- **Called by:** see module reverse index / flow diagrams
