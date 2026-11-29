# `frontend/src/app/core/engine/trail-validate.ts`

Generated API reference. Symbols: **3**.

## Reverse call index (same-file)

- `damageEventsFromTrail` ← `validateResolutionTrail`
- `filter` ← `validateResolutionTrail`
- `find` ← `validateResolutionTrail`
- `get` ← `validateResolutionTrail`
- `has` ← `validateResolutionTrail`
- `includes` ← `validateResolutionTrail`
- `map` ← `validateResolutionTrail`
- `push` ← `damageEventsFromTrail`, `validateResolutionTrail`
- `some` ← `validateResolutionTrail`
- `startsWith` ← `validateResolutionTrail`
- `toLowerCase` ← `validateResolutionTrail`

## Symbols

### `TrailValidation`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/engine/trail-validate.ts:9`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  ok: boolean;
  reasons: string[];
}`
- **Called by:** see module reverse index / flow diagrams

### `damageEventsFromTrail`
- **Kind:** function
- **File:** `frontend/src/app/core/engine/trail-validate.ts:14`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `trail`: `ResolutionTrail`
- **Returns:** `Array<{ from: string; to: string; amount: number }>`
- **Calls:** `out.push()`
- **Called by:** `validateResolutionTrail`

### `validateResolutionTrail`
- **Kind:** function
- **File:** `frontend/src/app/core/engine/trail-validate.ts:32`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `initial`: `GameState`
  - `trail`: `ResolutionTrail`
- **Returns:** `TrailValidation`
- **Calls:** `[
      ...(attackerObj?.card.keywords ?? []),
      ...(attackerObj?.computed?.keywords ?? []),
    ].map()`, `[...(o?.card.keywords ?? [])].map()`, `combat.attackers.some()`, `damageEventsFromTrail()`, `events.filter()`, `events.some()`, `initial.objects.find()`, `initial.players.map()`, `k.includes()`, `k.toLowerCase()`, `keywords.some()`, `kws.some()`, `lifeBefore.get()`, `playerIds.has()`, `r.startsWith()`, `reasons.push()`, `s.ruleRefs.some()`, `trail.steps.some()`
- **Called by:** see module reverse index / flow diagrams
