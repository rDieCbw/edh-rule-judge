# `frontend/src/app/core/game-state/can-resolve.ts`

Generated API reference. Symbols: **3**.

## Reverse call index (same-file)

- `filter` ← `canResolveGameState`, `scrubAssumptionsAgainstUnknownSlots`
- `has` ← `isDecisiveUnknownSlot`
- `includes` ← `scrubAssumptionsAgainstUnknownSlots`
- `some` ← `scrubAssumptionsAgainstUnknownSlots`
- `toLowerCase` ← `scrubAssumptionsAgainstUnknownSlots`

## Symbols

### `isDecisiveUnknownSlot`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/can-resolve.ts:10`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `slot`: `UnknownSlot`
- **Returns:** `boolean`
- **Calls:** `DECISIVE_UNKNOWN_SLOT_IDS.has()`
- **Called by:** see module reverse index / flow diagrams

### `canResolveGameState`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/can-resolve.ts:18`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `state`: `GameState | null | undefined`
- **Returns:** `{
  canResolve: boolean;
  decisiveSlots: UnknownSlot[];
}`
- **Calls:** `state.meta.unknownSlots.filter()`
- **Called by:** see module reverse index / flow diagrams

### `scrubAssumptionsAgainstUnknownSlots`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/can-resolve.ts:35`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `assumptions`: `string[]`
  - `unknownSlots`: `UnknownSlot[]`
- **Returns:** `string[]`
- **Calls:** `a.toLowerCase()`, `assumptions.filter()`, `t.includes()`, `unknownSlots.some()`
- **Called by:** see module reverse index / flow diagrams
