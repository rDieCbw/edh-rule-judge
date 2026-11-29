# `frontend/src/app/core/game-state/game-state.defaults.ts`

Generated API reference. Symbols: **8**.

## Reverse call index (same-file)

- `cloneGameState` ← `placeObject`
- `createPlayer` ← `createEmptyGameState`
- `emptyManaPool` ← `createPlayer`
- `emptyZones` ← `createPlayer`
- `filter` ← `placeObject`
- `find` ← `findObject`, `placeObject`
- `structuredClone` ← `cloneGameState`

## Symbols

### `emptyManaPool`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/game-state.defaults.ts:25`
- **Export:** yes
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `ManaPool`
- **Calls:** *(none in body)*
- **Called by:** `createPlayer`

### `emptyZones`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/game-state.defaults.ts:29`
- **Export:** yes
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `PlayerZones`
- **Calls:** *(none in body)*
- **Called by:** `createPlayer`

### `defaultObjectStatus`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/game-state.defaults.ts:42`
- **Export:** yes
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `GameObjectStatus`
- **Calls:** *(none in body)*
- **Called by:** see module reverse index / flow diagrams

### `createPlayer`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/game-state.defaults.ts:54`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `id`: `string`
  - `name`: `string`
  - `format`: `GameFormat`
- **Returns:** `GamePlayer`
- **Calls:** `emptyManaPool()`, `emptyZones()`
- **Called by:** `createEmptyGameState`

### `createEmptyGameState`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/game-state.defaults.ts:74`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `input`: `{
  format?: GameFormat;
  questionGoal?: { kind: QuestionGoalKind; summary: string };
  assumptions?: string[];
}` — (optional)
- **Returns:** `GameState`
- **Calls:** `createPlayer()`
- **Called by:** see module reverse index / flow diagrams

### `cloneGameState`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/game-state.defaults.ts:118`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `state`: `GameState`
- **Returns:** `GameState`
- **Calls:** `structuredClone()`
- **Called by:** `placeObject`

### `placeObject`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/game-state.defaults.ts:123`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `state`: `GameState`
  - `object`: `GameObject`
- **Returns:** `GameState`
- **Calls:** `cloneGameState()`, `next.objects.filter()`, `next.players.find()`, `player.zones[zone].filter()`
- **Called by:** see module reverse index / flow diagrams

### `findObject`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/game-state.defaults.ts:144`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `state`: `GameState`
  - `objectId`: `string`
- **Returns:** `GameObject | undefined`
- **Calls:** `state.objects.find()`
- **Called by:** see module reverse index / flow diagrams
