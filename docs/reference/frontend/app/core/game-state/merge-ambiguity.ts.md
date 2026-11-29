# `frontend/src/app/core/game-state/merge-ambiguity.ts`

Generated API reference. Symbols: **3**.

## Reverse call index (same-file)

- `add` ← `uniqueStrings`
- `has` ← `uniqueStrings`
- `map` ← `mergeGameStateIntoAmbiguity`, `unknownSlotsFromIds`
- `push` ← `uniqueStrings`
- `scrubAssumptionsAgainstUnknownSlots` ← `mergeGameStateIntoAmbiguity`
- `toLowerCase` ← `uniqueStrings`
- `trim` ← `uniqueStrings`
- `uniqueStrings` ← `mergeGameStateIntoAmbiguity`

## Symbols

### `mergeGameStateIntoAmbiguity`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/merge-ambiguity.ts:9`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `ambiguity`: `AmbiguityAnalysis`
  - `gameState`: `GameState | null | undefined`
- **Returns:** `AmbiguityAnalysis`
- **Calls:** `scrubAssumptionsAgainstUnknownSlots()`, `slots.map()`, `uniqueStrings()`
- **Called by:** see module reverse index / flow diagrams

### `unknownSlotsFromIds`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/merge-ambiguity.ts:56`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `slots`: `Array<Pick<UnknownSlot, 'id' | 'question' | 'reason'>>`
- **Returns:** `UnknownSlot[]`
- **Calls:** `slots.map()`
- **Called by:** see module reverse index / flow diagrams

### `uniqueStrings`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/merge-ambiguity.ts:66`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `values`: `string[]`
- **Returns:** `string[]`
- **Calls:** `out.push()`, `seen.add()`, `seen.has()`, `v.trim()`, `v.trim().toLowerCase()`
- **Called by:** `mergeGameStateIntoAmbiguity`
