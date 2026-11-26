# `frontend/src/app/features/chat/utils/card-from-tool.ts`

Generated API reference. Symbols: **5**.

## Reverse call index (same-file)

- `encodeURIComponent` ← `scryfallImageUrl`
- `filter` ← `cardsFromToolResult`
- `has` ← `isCardTool`
- `isArray` ← `cardsFromToolResult`
- `isCardTool` ← `cardsFromToolResult`
- `map` ← `cardsFromToolResult`
- `normalizeCard` ← `cardsFromToolResult`
- `startsWith` ← `isCardTool`
- `stringField` ← `normalizeCard`
- `trim` ← `stringField`

## Symbols

### `isCardTool`
- **Kind:** function
- **File:** `frontend/src/app/features/chat/utils/card-from-tool.ts:10`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `name`: `string`
- **Returns:** `boolean`
- **Calls:** `CARD_TOOLS.has()`, `name.startsWith()`
- **Called by:** `cardsFromToolResult`

### `cardsFromToolResult`
- **Kind:** function
- **File:** `frontend/src/app/features/chat/utils/card-from-tool.ts:18`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `toolName`: `string`
  - `result`: `unknown`
- **Returns:** `CardPreviewData[]`
- **Calls:** `Array.isArray()`, `isCardTool()`, `normalizeCard()`, `obj['cards']
        .map((item) => normalizeCard(item))
        .filter()`, `obj['cards']
        .map()`, `obj['data']
        .map((item) => normalizeCard(item))
        .filter()`, `obj['data']
        .map()`, `result
      .map((item) => normalizeCard(item))
      .filter()`, `result
      .map()`
- **Called by:** see module reverse index / flow diagrams

### `normalizeCard`
- **Kind:** function
- **File:** `frontend/src/app/features/chat/utils/card-from-tool.ts:51`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `raw`: `unknown`
- **Returns:** `CardPreviewData | null`
- **Calls:** `stringField()`
- **Called by:** `cardsFromToolResult`

### `stringField`
- **Kind:** function
- **File:** `frontend/src/app/features/chat/utils/card-from-tool.ts:81`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `obj`: `Record<string, unknown>`
  - `key`: `string`
- **Returns:** `string | undefined`
- **Calls:** `value.trim()`
- **Called by:** `normalizeCard`

### `scryfallImageUrl`
- **Kind:** function
- **File:** `frontend/src/app/features/chat/utils/card-from-tool.ts:89`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `cardId`: `string`
- **Returns:** `string`
- **Calls:** `encodeURIComponent()`
- **Called by:** see module reverse index / flow diagrams
