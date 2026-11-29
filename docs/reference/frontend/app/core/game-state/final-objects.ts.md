# `frontend/src/app/core/game-state/final-objects.ts`

Generated API reference. Symbols: **2**.

## Reverse call index (same-file)

- `map` ← `compactFinalObjects`

## Symbols

### `FinalObjectSnapshot`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/game-state/final-objects.ts:4`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  objectId: string;
  zone: GameObject['zone'];
  damageMarked: number;
}`
- **Called by:** see module reverse index / flow diagrams

### `compactFinalObjects`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/final-objects.ts:11`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `state`: `GameState`
- **Returns:** `FinalObjectSnapshot[]`
- **Calls:** `state.objects.map()`
- **Called by:** see module reverse index / flow diagrams
