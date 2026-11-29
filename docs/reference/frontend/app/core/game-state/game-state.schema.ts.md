# `frontend/src/app/core/game-state/game-state.schema.ts`

Generated API reference. Symbols: **5**.

## Reverse call index (same-file)

- `entries` ← `validateGameState`
- `has` ← `validateGameState`
- `isArray` ← `isRecord`, `validateGameState`
- `isFinite` ← `isNumber`
- `isNumber` ← `validateGameState`
- `isRecord` ← `validateGameState`
- `isString` ← `validateGameState`
- `map` ← `validateGameState`
- `push` ← `validateGameState`
- `some` ← `validateGameState`

## Symbols

### `GameStateValidation`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/game-state/game-state.schema.ts:4`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  ok: boolean;
  errors: string[];
}`
- **Called by:** see module reverse index / flow diagrams

### `isRecord`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/game-state.schema.ts:9`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `v`: `unknown`
- **Returns:** `v is Record<string, unknown>`
- **Calls:** `Array.isArray()`
- **Called by:** `validateGameState`

### `isString`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/game-state.schema.ts:13`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `v`: `unknown`
- **Returns:** `v is string`
- **Calls:** *(none in body)*
- **Called by:** `validateGameState`

### `isNumber`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/game-state.schema.ts:17`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `v`: `unknown`
- **Returns:** `v is number`
- **Calls:** `Number.isFinite()`
- **Called by:** `validateGameState`

### `validateGameState`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/game-state.schema.ts:22`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `raw`: `unknown`
- **Returns:** `GameStateValidation`
- **Calls:** `(raw['players'] as unknown[]).entries()`, `Array.isArray()`, `errors.push()`, `ids.has()`, `isNumber()`, `isRecord()`, `isString()`, `state.objects.map()`, `state.players.some()`
- **Called by:** see module reverse index / flow diagrams
