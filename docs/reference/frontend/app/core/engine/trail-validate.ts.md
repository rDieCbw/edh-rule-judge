# `frontend/src/app/core/engine/trail-validate.ts`

Generated API reference. Symbols: **7**.

## Reverse call index (same-file)

- `add` ← `dealersFromMutation`
- `damageEventsFromTrail` ← `validateResolutionTrail`
- `dealersFromMutation` ← `validateResolutionTrail`
- `filter` ← `validateResolutionTrail`
- `find` ← `validateResolutionTrail`
- `get` ← `validateResolutionTrail`
- `has` ← `validateResolutionTrail`
- `hasDoubleStrike` ← `validateResolutionTrail`
- `hasFirstStrike` ← `validateResolutionTrail`
- `includes` ← `hasDoubleStrike`, `hasFirstStrike`, `validateResolutionTrail`
- `map` ← `objectKeywords`, `validateResolutionTrail`
- `objectKeywords` ← `hasDoubleStrike`, `hasFirstStrike`
- `push` ← `damageEventsFromTrail`, `validateResolutionTrail`
- `some` ← `hasDoubleStrike`, `hasFirstStrike`, `validateResolutionTrail`
- `startsWith` ← `validateResolutionTrail`
- `toLowerCase` ← `objectKeywords`, `validateResolutionTrail`

## Symbols

### `TrailValidation`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/engine/trail-validate.ts:10`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  ok: boolean;
  reasons: string[];
}`
- **Called by:** see module reverse index / flow diagrams

### `damageEventsFromTrail`
- **Kind:** function
- **File:** `frontend/src/app/core/engine/trail-validate.ts:15`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `trail`: `ResolutionTrail`
- **Returns:** `Array<{ from: string; to: string; amount: number }>`
- **Calls:** `out.push()`
- **Called by:** `validateResolutionTrail`

### `objectKeywords`
- **Kind:** function
- **File:** `frontend/src/app/core/engine/trail-validate.ts:30`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `obj`: `GameObject | undefined`
- **Returns:** `string[]`
- **Calls:** `[
    ...(obj.card.keywords ?? []),
    ...(obj.computed?.keywords ?? []),
  ].map()`, `k.toLowerCase()`
- **Called by:** `hasFirstStrike`, `hasDoubleStrike`

### `hasFirstStrike`
- **Kind:** function
- **File:** `frontend/src/app/core/engine/trail-validate.ts:40`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `obj`: `GameObject | undefined`
- **Returns:** `boolean`
- **Calls:** `k.includes()`, `objectKeywords()`, `objectKeywords(obj).some()`
- **Called by:** `validateResolutionTrail`

### `hasDoubleStrike`
- **Kind:** function
- **File:** `frontend/src/app/core/engine/trail-validate.ts:44`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `obj`: `GameObject | undefined`
- **Returns:** `boolean`
- **Calls:** `k.includes()`, `objectKeywords()`, `objectKeywords(obj).some()`
- **Called by:** `validateResolutionTrail`

### `dealersFromMutation`
- **Kind:** function
- **File:** `frontend/src/app/core/engine/trail-validate.ts:51`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `mutation`: `unknown`
- **Returns:** `string[]`
- **Calls:** `ids.add()`
- **Called by:** `validateResolutionTrail`

### `validateResolutionTrail`
- **Kind:** function
- **File:** `frontend/src/app/core/engine/trail-validate.ts:71`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `initial`: `GameState`
  - `trail`: `ResolutionTrail`
- **Returns:** `TrailValidation`
- **Calls:** `[
      ...(attackerObj?.card.keywords ?? []),
      ...(attackerObj?.computed?.keywords ?? []),
    ].map()`, `[...(o?.card.keywords ?? [])].map()`, `combat.attackers.some()`, `damageEventsFromTrail()`, `dealers.filter()`, `dealersFromMutation()`, `events.filter()`, `events.some()`, `hasDoubleStrike()`, `hasFirstStrike()`, `initial.objects.find()`, `initial.players.map()`, `k.includes()`, `k.toLowerCase()`, `keywords.some()`, `kws.some()`, `lifeBefore.get()`, `playerIds.has()`, `r.startsWith()`, `reasons.push()`, `s.ruleRefs.some()`, `trail.steps.some()`
- **Called by:** see module reverse index / flow diagrams
