# `frontend/src/app/core/facts/hypothesis-overlay.ts`

Generated API reference. Symbols: **10**.

## Reverse call index (same-file)

- `cloneGameState` ← `applyOverlay`
- `filter` ← `addHypothesis`, `applyOverlay`, `decisiveHypotheses`, `proposeCombatRolesHypothesis`
- `find` ← `applyOverlay`
- `includes` ← `proposeCombatRolesHypothesis`
- `makeCombatAttacker` ← `applyOverlay`
- `map` ← `applyOverlay`, `overlayAssumptionLines`
- `placeObject` ← `applyOverlay`
- `push` ← `applyOverlay`
- `some` ← `proposeCombatRolesHypothesis`
- `toLowerCase` ← `proposeCombatRolesHypothesis`

## Symbols

### `HypothesisImpact`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/facts/hypothesis-overlay.ts:16`
- **Export:** yes
- **Visibility:** public
- **Returns:** `'decisive' | 'non_decisive'`
- **Called by:** see module reverse index / flow diagrams

### `Hypothesis`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/facts/hypothesis-overlay.ts:18`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  id: string;
  field: string;
  value: unknown;
  impact: HypothesisImpact;
  reason: string;
  status: 'hypothesis';
}`
- **Called by:** see module reverse index / flow diagrams

### `HypothesisOverlay`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/facts/hypothesis-overlay.ts:27`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  hypotheses: Hypothesis[];
}`
- **Called by:** see module reverse index / flow diagrams

### `emptyHypothesisOverlay`
- **Kind:** function
- **File:** `frontend/src/app/core/facts/hypothesis-overlay.ts:31`
- **Export:** yes
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `HypothesisOverlay`
- **Calls:** *(none in body)*
- **Called by:** see module reverse index / flow diagrams

### `addHypothesis`
- **Kind:** function
- **File:** `frontend/src/app/core/facts/hypothesis-overlay.ts:35`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `overlay`: `HypothesisOverlay`
  - `hypothesis`: `Hypothesis`
- **Returns:** `HypothesisOverlay`
- **Calls:** `overlay.hypotheses.filter()`
- **Called by:** see module reverse index / flow diagrams

### `decisiveHypotheses`
- **Kind:** function
- **File:** `frontend/src/app/core/facts/hypothesis-overlay.ts:43`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `overlay`: `HypothesisOverlay`
- **Returns:** `Hypothesis[]`
- **Calls:** `overlay.hypotheses.filter()`
- **Called by:** see module reverse index / flow diagrams

### `makeCombatAttacker`
- **Kind:** function
- **File:** `frontend/src/app/core/facts/hypothesis-overlay.ts:47`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `attackerId`: `string`
  - `defenderPlayerId`: `string`
  - `blockerIds`: `string[]`
- **Returns:** `CombatAttacker`
- **Calls:** *(none in body)*
- **Called by:** `applyOverlay`

### `proposeCombatRolesHypothesis`
- **Kind:** function
- **File:** `frontend/src/app/core/facts/hypothesis-overlay.ts:69`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `state`: `GameState`
- **Returns:** `HypothesisOverlay | null`
- **Calls:** `(o.card.typeLine ?? '').toLowerCase()`, `(o.card.typeLine ?? '').toLowerCase().includes()`, `state.meta.unknownSlots.some()`, `state.objects.filter()`
- **Called by:** see module reverse index / flow diagrams

### `applyOverlay`
- **Kind:** function
- **File:** `frontend/src/app/core/facts/hypothesis-overlay.ts:113`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `state`: `GameState`
  - `overlay`: `HypothesisOverlay`
- **Returns:** `GameState`
- **Calls:** `assumptionLines.map()`, `assumptionLines.push()`, `cloneGameState()`, `makeCombatAttacker()`, `next.meta.unknownSlots.filter()`, `next.objects.find()`, `placeObject()`
- **Called by:** see module reverse index / flow diagrams

### `overlayAssumptionLines`
- **Kind:** function
- **File:** `frontend/src/app/core/facts/hypothesis-overlay.ts:176`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `overlay`: `HypothesisOverlay`
- **Returns:** `string[]`
- **Calls:** `overlay.hypotheses.map()`
- **Called by:** see module reverse index / flow diagrams
