# `frontend/src/app/core/ai/turn-trace.ts`

Generated API reference. Symbols: **21**.

## Reverse call index (same-file)

- `charCodeAt` ← `hashText`
- `findIndex` ← `TurnTraceBuilder.upsert`
- `imul` ← `hashText`
- `isFinite` ← `spanLatencyMs`, `turnWallClockMs`
- `isSpanRunning` ← `spanLatencyMs`, `turnWallClockMs`
- `max` ← `formatLatencyMs`, `spanLatencyMs`, `truncateText`, `turnWallClockMs`
- `min` ← `turnWallClockMs`
- `now` ← `endSpan`, `startSpan`
- `padStart` ← `hashText`
- `parse` ← `spanLatencyMs`, `turnWallClockMs`
- `push` ← `TurnTraceBuilder.add`, `TurnTraceBuilder.upsert`
- `randomUUID` ← `startSpan`
- `round` ← `endSpan`, `formatLatencyMs`, `spanLatencyMs`, `turnWallClockMs`
- `slice` ← `truncateText`
- `String` ← `previewJson`
- `stringify` ← `previewJson`
- `toFixed` ← `formatLatencyMs`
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
  | 'entity_resolution'
  | 'mcp_sync'
  | 'rag_status'
  | 'rag_retrieve'
  | 'graph_expand'
  | 'auditor'
  | 'game_state_build'
  | 'game_state_resolve'
  | 'system_prompt'
  | 'llm_decision_reasoning'
  | 'llm_generate_answer'
  | 'tool_call'
  | 'error'`
- **Called by:** see module reverse index / flow diagrams

### `TracePhase`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/turn-trace.ts:25`
- **Export:** yes
- **Visibility:** public
- **Returns:** `| 'classifying'
  | 'retrieving'
  | 'reasoning'
  | 'tooling'
  | 'generating'
  | 'done'
  | 'error'`
- **Called by:** see module reverse index / flow diagrams

### `TraceSpanStatus`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/turn-trace.ts:34`
- **Export:** yes
- **Visibility:** public
- **Returns:** `'running' | 'completed'`
- **Called by:** see module reverse index / flow diagrams

### `TraceSpan`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/turn-trace.ts:36`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  id: string;
  parentId?: string;
  name: TraceSpanName;
  phase: TracePhase;
  status: TraceSpanStatus;
  startedAt: string;
  /** Present when status is completed. */
  endedAt?: string;
  /** Wall time from startSpan to endSpan (ms). Present when completed. */
  latencyMs?: number;
  ok: boolean;
  summary: string;
  detail: Record<string, unknown>;
}`
- **Called by:** see module reverse index / flow diagrams

### `TurnTrace`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/turn-trace.ts:52`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  turnId: string;
  conversationId: string;
  spans: TraceSpan[];
}`
- **Called by:** see module reverse index / flow diagrams

### `isSpanRunning`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/turn-trace.ts:58`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `span`: `TraceSpan`
- **Returns:** `boolean`
- **Calls:** *(none in body)*
- **Called by:** `spanLatencyMs`, `turnWallClockMs`

### `spanLatencyMs`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/turn-trace.ts:63`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `span`: `TraceSpan`
- **Returns:** `number`
- **Calls:** `Date.parse()`, `Math.max()`, `Math.round()`, `Number.isFinite()`, `isSpanRunning()`
- **Called by:** see module reverse index / flow diagrams

### `formatLatencyMs`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/turn-trace.ts:85`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `ms`: `number`
- **Returns:** `string`
- **Calls:** `Math.max()`, `Math.round()`, `seconds.toFixed()`
- **Called by:** see module reverse index / flow diagrams

### `turnWallClockMs`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/turn-trace.ts:102`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `trace`: `TurnTrace`
  - `nowMs`: `number` — (optional) default=Date.now()
  - `opts`: `{ live?: boolean }` — (optional) default={}
- **Returns:** `number`
- **Calls:** `Date.parse()`, `Math.max()`, `Math.min()`, `Math.round()`, `Number.isFinite()`, `isSpanRunning()`
- **Called by:** see module reverse index / flow diagrams

### `truncateText`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/turn-trace.ts:141`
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
- **File:** `frontend/src/app/core/ai/turn-trace.ts:151`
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
- **File:** `frontend/src/app/core/ai/turn-trace.ts:163`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `value`: `string`
- **Returns:** `string`
- **Calls:** `(hash >>> 0).toString()`, `(hash >>> 0).toString(16).padStart()`, `Math.imul()`, `value.charCodeAt()`
- **Called by:** see module reverse index / flow diagrams

### `OpenTraceSpan`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/turn-trace.ts:172`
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
- **File:** `frontend/src/app/core/ai/turn-trace.ts:181`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `name`: `TraceSpanName`
  - `phase`: `TracePhase`
  - `parentId`: `string` — (optional)
- **Returns:** `OpenTraceSpan`
- **Calls:** `crypto.randomUUID()`, `new Date().toISOString()`, `performance.now()`
- **Called by:** see module reverse index / flow diagrams

### `runningSpan`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/turn-trace.ts:197`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `open`: `OpenTraceSpan`
  - `opts`: `{
    summary: string;
    detail?: Record<string, unknown>;
  }`
- **Returns:** `TraceSpan`
- **Calls:** *(none in body)*
- **Called by:** see module reverse index / flow diagrams

### `endSpan`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/turn-trace.ts:217`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `open`: `OpenTraceSpan`
  - `opts`: `{
    ok: boolean;
    summary: string;
    detail?: Record<string, unknown>;
    /** Override phase on completion (e.g. answer → done). */
    phase?: TracePhase;
  }`
- **Returns:** `TraceSpan`
- **Calls:** `Math.round()`, `new Date().toISOString()`, `performance.now()`
- **Called by:** see module reverse index / flow diagrams

### `TurnTraceBuilder`
- **Kind:** class
- **File:** `frontend/src/app/core/ai/turn-trace.ts:247`
- **Export:** yes
- **Visibility:** public
- **Called by:** see module reverse index / flow diagrams

### `TurnTraceBuilder.constructor`
- **Kind:** constructor
- **File:** `frontend/src/app/core/ai/turn-trace.ts:250`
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
- **File:** `frontend/src/app/core/ai/turn-trace.ts:255`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `span`: `TraceSpan`
- **Returns:** `TraceSpan`
- **Calls:** `this.spans.push()`
- **Called by:** see module reverse index / flow diagrams

### `TurnTraceBuilder.upsert`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/turn-trace.ts:261`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `span`: `TraceSpan`
- **Returns:** `TraceSpan`
- **Calls:** `this.spans.findIndex()`, `this.spans.push()`
- **Called by:** see module reverse index / flow diagrams

### `TurnTraceBuilder.finish`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/turn-trace.ts:271`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `TurnTrace`
- **Calls:** *(none in body)*
- **Called by:** see module reverse index / flow diagrams
