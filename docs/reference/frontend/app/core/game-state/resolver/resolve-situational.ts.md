# `frontend/src/app/core/game-state/resolver/resolve-situational.ts`

Generated API reference. Symbols: **17**.

## Reverse call index (same-file)

- `add` ← `collectCitedRefs`
- `advanceTurnStep` ← `resolveSituational`
- `applyCombatDamageTba` ← `applyTurnBasedActions`
- `applyEffect` ← `resolveSituational`, `resolveStackTop`
- `applyStateBasedActions` ← `runSbaLoop`
- `applyTurnBasedActions` ← `resolveSituational`
- `cloneGameState` ← `advanceTurnStep`, `applyEffect`, `applyStateBasedActions`, `resolveSituational`, `resolveStackTop`
- `collectCitedRefs` ← `resolveSituational`
- `every` ← `resolveSituational`
- `filter` ← `applyEffect`, `applyStateBasedActions`, `moveToGraveyard`, `resolveSituational`
- `find` ← `applyEffect`, `applyStateBasedActions`
- `findIndex` ← `applyEffect`
- `findObject` ← `applyEffect`, `moveToGraveyard`
- `get` ← `applyStateBasedActions`
- `goalLikelyMet` ← `resolveSituational`
- `has` ← `collectCitedRefs`, `preScanUnsupported`
- `includes` ← `applyEffect`, `applyStateBasedActions`, `applyTurnBasedActions`, `goalLikelyMet`, `isCreature`, `isPlaneswalker`, `moveToGraveyard`, `resolveSituational`
- `indexOf` ← `advanceTurnStep`
- `isCreature` ← `applyStateBasedActions`
- `isFinite` ← `parsePt`
- `isPlaneswalker` ← `applyStateBasedActions`
- `join` ← `resolveSituational`
- `map` ← `applyEffect`, `resolveSituational`
- `max` ← `applyEffect`
- `moveToGraveyard` ← `applyEffect`, `applyStateBasedActions`
- `Number` ← `parsePt`
- `parsePt` ← `applyStateBasedActions`, `toughnessOf`
- `placeObject` ← `applyEffect`, `moveToGraveyard`
- `preScanUnsupported` ← `resolveSituational`
- `push` ← `applyEffect`, `applyStateBasedActions`, `collectCitedRefs`, `resolveSituational`, `runSbaLoop`
- `randomUUID` ← `resolveSituational`, `step`
- `resolveStackTop` ← `resolveSituational`
- `runSbaLoop` ← `resolveSituational`
- `set` ← `applyStateBasedActions`
- `slice` ← `applyStateBasedActions`, `resolveSituational`, `resolveStackTop`
- `some` ← `goalLikelyMet`, `isCreature`
- `step` ← `applyEffect`, `applyStateBasedActions`, `resolveSituational`, `resolveStackTop`
- `syncCombatBlockers` ← `resolveSituational`
- `toLowerCase` ← `applyEffect`, `applyStateBasedActions`, `collectCitedRefs`, `isCreature`, `isPlaneswalker`
- `toughnessOf` ← `applyStateBasedActions`
- `trim` ← `collectCitedRefs`
- `values` ← `applyStateBasedActions`
- `zoneChangeDestroyMutation` ← `applyStateBasedActions`

## Symbols

### `step`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/resolver/resolve-situational.ts:46`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `kind`: `ResolutionStep['kind']`
  - `summary`: `string`
  - `ruleRefs`: `string[]`
  - `mutation`: `ResolutionStep['mutation']` — (optional)
- **Returns:** `ResolutionStep`
- **Calls:** `crypto.randomUUID()`
- **Called by:** `applyEffect`, `applyStateBasedActions`, `resolveStackTop`, `resolveSituational`

### `zoneChangeDestroyMutation`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/resolver/resolve-situational.ts:62`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `objectId`: `string`
  - `opts`: `{ damageMarked?: number; sbaRule?: string }` — (optional)
- **Returns:** `ResolutionStep['mutation']`
- **Calls:** *(none in body)*
- **Called by:** `applyStateBasedActions`

### `collectCitedRefs`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/resolver/resolve-situational.ts:77`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `steps`: `ResolutionStep[]`
- **Returns:** `string[]`
- **Calls:** `out.push()`, `r.trim()`, `r.trim().toLowerCase()`, `seen.add()`, `seen.has()`
- **Called by:** `resolveSituational`

### `parsePt`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/resolver/resolve-situational.ts:93`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `value`: `string | undefined`
- **Returns:** `number | null`
- **Calls:** `Number()`, `Number.isFinite()`
- **Called by:** `toughnessOf`, `applyStateBasedActions`

### `isCreature`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/resolver/resolve-situational.ts:101`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `obj`: `GameObject`
- **Returns:** `boolean`
- **Calls:** `(obj.card.typeLine ?? '').toLowerCase()`, `line.includes()`, `t.toLowerCase()`, `types.some()`
- **Called by:** `applyStateBasedActions`

### `isPlaneswalker`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/resolver/resolve-situational.ts:110`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `obj`: `GameObject`
- **Returns:** `boolean`
- **Calls:** `(obj.card.typeLine ?? '').toLowerCase()`, `line.includes()`
- **Called by:** `applyStateBasedActions`

### `toughnessOf`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/resolver/resolve-situational.ts:115`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `obj`: `GameObject`
- **Returns:** `number | null`
- **Calls:** `parsePt()`
- **Called by:** `applyStateBasedActions`

### `moveToGraveyard`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/resolver/resolve-situational.ts:122`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `state`: `GameState`
  - `objectId`: `string`
- **Returns:** `GameState`
- **Calls:** `findObject()`, `other.attachments.filter()`, `other.attachments.includes()`, `placeObject()`
- **Called by:** `applyEffect`, `applyStateBasedActions`

### `applyEffect`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/resolver/resolve-situational.ts:156`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `state`: `GameState`
  - `effect`: `SituationalEffect`
- **Returns:** `{ state: GameState; unsupported?: string; steps: ResolutionStep[] }`
- **Calls:** `(o.card.typeLine ?? '').toLowerCase()`, `Math.max()`, `cloneGameState()`, `counters.findIndex()`, `counters.push()`, `effect.keyword.toLowerCase()`, `findObject()`, `k.toLowerCase()`, `keywords.map((k) => k.toLowerCase()).includes()`, `keywords.map()`, `keywords.push()`, `line.includes()`, `moveToGraveyard()`, `next.objects
              .filter((o) => {
                const line = (o.card.typeLine ?? '').toLowerCase();
                return (
                  o.zone === 'battlefield' &&
                  line.includes('land') &&
                  !line.includes('basic')
                );
              })
              .map()`, `next.objects
              .filter()`, `next.players.find()`, `placeObject()`, `step()`, `steps.push()`
- **Called by:** `resolveStackTop`, `resolveSituational`

### `applyStateBasedActions`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/resolver/resolve-situational.ts:352`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `state`: `GameState`
- **Returns:** `{
  state: GameState;
  steps: ResolutionStep[];
  changed: boolean;
}`
- **Calls:** `(o.card.typeLine ?? '').toLowerCase()`, `(o.card.typeLine ?? '').toLowerCase().includes()`, `byKey.get()`, `byKey.set()`, `byKey.values()`, `c.type.toLowerCase()`, `cloneGameState()`, `group.slice()`, `isCreature()`, `isPlaneswalker()`, `leg.card.name.toLowerCase()`, `list.push()`, `moveToGraveyard()`, `next.objects.filter()`, `obj.counters.find()`, `parsePt()`, `step()`, `steps.push()`, `toughnessOf()`, `zoneChangeDestroyMutation()`
- **Called by:** `runSbaLoop`

### `resolveStackTop`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/resolver/resolve-situational.ts:476`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `state`: `GameState`
- **Returns:** `{
  state: GameState;
  steps: ResolutionStep[];
  unsupported?: string;
}`
- **Calls:** `applyEffect()`, `cloneGameState()`, `next.stack.slice()`, `step()`
- **Called by:** `resolveSituational`

### `preScanUnsupported`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/resolver/resolve-situational.ts:513`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `state`: `GameState`
- **Returns:** `string | null`
- **Calls:** `SUPPORTED_EFFECT_TYPES.has()`
- **Called by:** `resolveSituational`

### `applyTurnBasedActions`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/resolver/resolve-situational.ts:537`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `state`: `GameState`
- **Returns:** `{
  state: GameState;
  steps: ResolutionStep[];
  unsupported?: string;
}`
- **Calls:** `TBA_COMBAT_DAMAGE_STEPS.includes()`, `applyCombatDamageTba()`
- **Called by:** `resolveSituational`

### `advanceTurnStep`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/resolver/resolve-situational.ts:563`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `state`: `GameState`
- **Returns:** `GameState | null`
- **Calls:** `STEP_ORDER.indexOf()`, `cloneGameState()`
- **Called by:** `resolveSituational`

### `runSbaLoop`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/resolver/resolve-situational.ts:591`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `state`: `GameState`
- **Returns:** `{
  state: GameState;
  steps: ResolutionStep[];
}`
- **Calls:** `applyStateBasedActions()`, `steps.push()`
- **Called by:** `resolveSituational`

### `goalLikelyMet`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/resolver/resolve-situational.ts:609`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `state`: `GameState`
  - `steps`: `ResolutionStep[]`
- **Returns:** `boolean`
- **Calls:** `s.ruleRefs.includes()`, `steps.some()`
- **Called by:** `resolveSituational`

### `resolveSituational`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/resolver/resolve-situational.ts:630`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `state`: `GameState`
- **Returns:** `ResolutionTrail`
- **Calls:** `TBA_COMBAT_DAMAGE_STEPS.includes()`, `advanceTurnStep()`, `applyEffect()`, `applyTurnBasedActions()`, `cloneGameState()`, `collectCitedRefs()`, `crypto.randomUUID()`, `goalLikelyMet()`, `preScanUnsupported()`, `resolveStackTop()`, `runSbaLoop()`, `state.meta.unknownSlots.map((s) => s.id).join()`, `state.meta.unknownSlots.map()`, `step()`, `steps
      .filter((s) => s.kind === 'tba' || s.kind === 'sba' || s.kind === 'effect')
      .map((s) => s.summary)
      .slice()`, `steps
      .filter((s) => s.kind === 'tba' || s.kind === 'sba' || s.kind === 'effect')
      .map((s) => s.summary)
      .slice(-6)
      .join()`, `steps
      .filter((s) => s.kind === 'tba' || s.kind === 'sba' || s.kind === 'effect')
      .map()`, `steps
      .filter()`, `steps.every()`, `steps.push()`, `syncCombatBlockers()`
- **Called by:** see module reverse index / flow diagrams
