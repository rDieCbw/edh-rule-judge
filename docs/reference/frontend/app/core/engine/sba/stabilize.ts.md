# `frontend/src/app/core/engine/sba/stabilize.ts`

Generated API reference. Symbols: **1**.

## Reverse call index (same-file)

- `randomUUID` ← `stabilizeGame`
- `runSbaLoop` ← `stabilizeGame`
- `syncCombatBlockers` ← `stabilizeGame`

## Symbols

### `stabilizeGame`
- **Kind:** function
- **File:** `frontend/src/app/core/engine/sba/stabilize.ts:17`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `state`: `GameState`
- **Returns:** `{
  state: GameState;
  steps: ResolutionStep[];
}`
- **Calls:** `crypto.randomUUID()`, `runSbaLoop()`, `syncCombatBlockers()`
- **Called by:** see module reverse index / flow diagrams
