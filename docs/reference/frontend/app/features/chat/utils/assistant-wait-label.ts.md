# `frontend/src/app/features/chat/utils/assistant-wait-label.ts`

Generated API reference. Symbols: **2**.

## Reverse call index (same-file)

- `focusSpan` ← `assistantWaitLabel`
- `has` ← `assistantWaitLabel`

## Symbols

### `assistantWaitLabel`
- **Kind:** function
- **File:** `frontend/src/app/features/chat/utils/assistant-wait-label.ts:28`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `trace`: `TurnTrace | null | undefined`
- **Returns:** `string`
- **Calls:** `GATHERING_NAMES.has()`, `UNDERSTANDING_NAMES.has()`, `focusSpan()`
- **Called by:** see module reverse index / flow diagrams

### `focusSpan`
- **Kind:** function
- **File:** `frontend/src/app/features/chat/utils/assistant-wait-label.ts:50`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `spans`: `readonly TraceSpan[]`
- **Returns:** `TraceSpan | undefined`
- **Calls:** *(none in body)*
- **Called by:** `assistantWaitLabel`
