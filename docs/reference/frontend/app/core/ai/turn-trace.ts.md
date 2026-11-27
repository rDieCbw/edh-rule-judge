# `frontend/src/app/core/ai/turn-trace.ts`

Generated API reference. Symbols: **14**.

## Reverse call index (same-file)

- `charCodeAt` ← `hashText`
- `imul` ← `hashText`
- `max` ← `truncateText`
- `now` ← `endSpan`, `startSpan`
- `padStart` ← `hashText`
- `push` ← `TurnTraceBuilder.add`
- `randomUUID` ← `startSpan`
- `round` ← `endSpan`
- `slice` ← `truncateText`
- `String` ← `previewJson`
- `stringify` ← `previewJson`
- `toISOString` ← `endSpan`, `startSpan`
- `toString` ← `hashText`
- `truncateText` ← `previewJson`

## Symbols

### `TraceSpanName`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/turn-trace.ts:5`
- **Export:** yes
- **Visibility:** public
- **Returns:** `| 'input'
  | 'language'
  | 'ambiguity'
  | 'intent'
  | 'entity_extract'
  | 'mcp_sync'
  | 'rag_status'
  | 'rag_retrieve'
  | 'system_prompt'
  | 'llm_generate'
  | 'tool_call'
  | 'answer'
  | 'error'`
- **Called by:** see module reverse index / flow diagrams

### `TracePhase`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/turn-trace.ts:20`
- **Export:** yes
- **Visibility:** public
- **Returns:** `| 'classifying'
  | 'retrieving'
  | 'tooling'
  | 'generating'
  | 'done'
  | 'error'`
- **Called by:** see module reverse index / flow diagrams

### `TraceSpan`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/turn-trace.ts:28`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  id: string;
  parentId?: string;
  name: TraceSpanName;
  phase: TracePhase;
  startedAt: string;
  endedAt: string;
  ok: boolean;
  summary: string;
  detail: Record<string, unknown>;
}`
- **Called by:** see module reverse index / flow diagrams

### `TurnTrace`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/turn-trace.ts:40`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  turnId: string;
  conversationId: string;
  spans: TraceSpan[];
}`
- **Called by:** see module reverse index / flow diagrams

### `truncateText`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/turn-trace.ts:49`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `value`: `string`
  - `max`: `number` — (optional) default=TRACE_PREVIEW_CHARS
- **Returns:** `string`
- **Calls:** `Math.max()`, `value.slice()`
- **Called by:** `previewJson`

### `previewJson`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/turn-trace.ts:59`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `value`: `unknown`
  - `max`: `number` — (optional) default=TRACE_JSON_PREVIEW_CHARS
- **Returns:** `string`
- **Calls:** `JSON.stringify()`, `String()`, `truncateText()`
- **Called by:** see module reverse index / flow diagrams

### `hashText`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/turn-trace.ts:71`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `value`: `string`
- **Returns:** `string`
- **Calls:** `(hash >>> 0).toString()`, `(hash >>> 0).toString(16).padStart()`, `Math.imul()`, `value.charCodeAt()`
- **Called by:** see module reverse index / flow diagrams

### `OpenTraceSpan`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/turn-trace.ts:80`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  id: string;
  parentId?: string;
  name: TraceSpanName;
  phase: TracePhase;
  startedAt: string;
  startedMs: number;
}`
- **Called by:** see module reverse index / flow diagrams

### `startSpan`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/turn-trace.ts:89`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `name`: `TraceSpanName`
  - `phase`: `TracePhase`
  - `parentId`: `string` — (optional)
- **Returns:** `OpenTraceSpan`
- **Calls:** `crypto.randomUUID()`, `new Date().toISOString()`, `performance.now()`
- **Called by:** see module reverse index / flow diagrams

### `endSpan`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/turn-trace.ts:104`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `open`: `OpenTraceSpan`
  - `opts`: `{
    ok: boolean;
    summary: string;
    detail?: Record<string, unknown>;
  }`
- **Returns:** `TraceSpan`
- **Calls:** `Math.round()`, `new Date().toISOString()`, `performance.now()`
- **Called by:** see module reverse index / flow diagrams

### `TurnTraceBuilder`
- **Kind:** class
- **File:** `frontend/src/app/core/ai/turn-trace.ts:128`
- **Export:** yes
- **Visibility:** public
- **Called by:** see module reverse index / flow diagrams

### `TurnTraceBuilder.constructor`
- **Kind:** constructor
- **File:** `frontend/src/app/core/ai/turn-trace.ts:131`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `turnId`: `string`
  - `conversationId`: `string`
- **Returns:** `unknown`
- **Calls:** *(none in body)*
- **Called by:** see module reverse index / flow diagrams

### `TurnTraceBuilder.add`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/turn-trace.ts:136`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `span`: `TraceSpan`
- **Returns:** `TraceSpan`
- **Calls:** `this.spans.push()`
- **Called by:** see module reverse index / flow diagrams

### `TurnTraceBuilder.finish`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/turn-trace.ts:141`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `TurnTrace`
- **Calls:** *(none in body)*
- **Called by:** see module reverse index / flow diagrams
