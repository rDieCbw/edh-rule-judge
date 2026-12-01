# `frontend/src/app/core/game-state/resolver/combat-damage.ts`

Generated API reference. Symbols: **11**.

## Reverse call index (same-file)

- `add` ← `eligibleCombatDamageDealers`
- `attackerWasBlocked` ← `applyCombatDamageTba`, `syncCombatBlockers`
- `Boolean` ← `applyCombatDamageTba`, `syncCombatBlockers`
- `cloneGameState` ← `applyCombatDamageTba`
- `declaredBlockers` ← `applyCombatDamageTba`, `attackerWasBlocked`, `eligibleCombatDamageDealers`, `syncCombatBlockers`
- `defenderPlayerId` ← `applyCombatDamageTba`
- `eligibleCombatDamageDealers` ← `applyCombatDamageTba`
- `filter` ← `applyCombatDamageTba`, `objectAbilityNames`, `syncCombatBlockers`
- `find` ← `applyCombatDamageTba`
- `findObject` ← `applyCombatDamageTba`, `eligibleCombatDamageDealers`, `syncCombatBlockers`
- `has` ← `applyCombatDamageTba`
- `isFinite` ← `parsePt`
- `makeStep` ← `applyCombatDamageTba`
- `map` ← `applyCombatDamageTba`, `objectAbilityNames`, `syncCombatBlockers`
- `Number` ← `parsePt`
- `objectAbilityNames` ← `objectHasAbility`
- `objectHasAbility` ← `applyCombatDamageTba`, `eligibleCombatDamageDealers`
- `parsePt` ← `powerOf`
- `placeObject` ← `applyCombatDamageTba`
- `powerOf` ← `applyCombatDamageTba`
- `push` ← `applyCombatDamageTba`, `eligibleCombatDamageDealers`
- `randomUUID` ← `makeStep`
- `replace` ← `objectHasAbility`
- `some` ← `applyCombatDamageTba`, `objectHasAbility`
- `syncCombatBlockers` ← `applyCombatDamageTba`
- `toLowerCase` ← `objectAbilityNames`, `objectHasAbility`
- `trim` ← `objectAbilityNames`, `objectHasAbility`

## Symbols

### `parsePt`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/resolver/combat-damage.ts:10`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `value`: `string | undefined`
- **Returns:** `number | null`
- **Calls:** `Number()`, `Number.isFinite()`
- **Called by:** `powerOf`

### `objectAbilityNames`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/resolver/combat-damage.ts:19`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `obj`: `GameObject`
- **Returns:** `string[]`
- **Calls:** `k.trim()`, `k.trim().toLowerCase()`, `raw.map((k) => k.trim().toLowerCase()).filter()`, `raw.map()`
- **Called by:** `objectHasAbility`

### `objectHasAbility`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/resolver/combat-damage.ts:28`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `obj`: `GameObject`
  - `abilityName`: `string`
- **Returns:** `boolean`
- **Calls:** `abilityName.trim()`, `abilityName.trim().toLowerCase()`, `k.replace()`, `objectAbilityNames()`, `objectAbilityNames(obj).some()`, `want.replace()`
- **Called by:** `eligibleCombatDamageDealers`, `applyCombatDamageTba`

### `powerOf`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/resolver/combat-damage.ts:35`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `obj`: `GameObject`
- **Returns:** `number`
- **Calls:** `parsePt()`
- **Called by:** `applyCombatDamageTba`

### `declaredBlockers`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/resolver/combat-damage.ts:42`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `atk`: `CombatAttacker`
- **Returns:** `string[]`
- **Calls:** *(none in body)*
- **Called by:** `attackerWasBlocked`, `syncCombatBlockers`, `eligibleCombatDamageDealers`, `applyCombatDamageTba`

### `attackerWasBlocked`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/resolver/combat-damage.ts:49`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `atk`: `CombatAttacker`
- **Returns:** `boolean`
- **Calls:** `declaredBlockers()`
- **Called by:** `syncCombatBlockers`, `applyCombatDamageTba`

### `defenderPlayerId`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/resolver/combat-damage.ts:56`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `atk`: `CombatAttacker`
- **Returns:** `string`
- **Calls:** *(none in body)*
- **Called by:** `applyCombatDamageTba`

### `syncCombatBlockers`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/resolver/combat-damage.ts:66`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `state`: `GameState`
- **Returns:** `GameState`
- **Calls:** `Boolean()`, `attackerWasBlocked()`, `declared.filter()`, `declaredBlockers()`, `findObject()`, `state.combat.attackers.map()`
- **Called by:** `applyCombatDamageTba`

### `eligibleCombatDamageDealers`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/resolver/combat-damage.ts:95`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `state`: `GameState`
  - `step`: `TurnStep`
- **Returns:** `string[]`
- **Calls:** `combatantIds.add()`, `declaredBlockers()`, `findObject()`, `objectHasAbility()`, `out.push()`
- **Called by:** `applyCombatDamageTba`

### `makeStep`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/resolver/combat-damage.ts:135`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `summary`: `string`
  - `ruleRefs`: `string[]`
  - `mutation`: `ResolutionStep['mutation']` — (optional)
- **Returns:** `ResolutionStep`
- **Calls:** `crypto.randomUUID()`
- **Called by:** `applyCombatDamageTba`

### `applyCombatDamageTba`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/resolver/combat-damage.ts:152`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `state`: `GameState`
- **Returns:** `{
  state: GameState;
  steps: ResolutionStep[];
  applied: boolean;
}`
- **Calls:** `(
      atk.currentBlockerIds?.length
        ? atk.currentBlockerIds
        : declared
    ).filter()`, `Boolean()`, `[...damagedObjectIds].map()`, `[...dealers].some()`, `assignRefs.push()`, `attackerWasBlocked()`, `cloneGameState()`, `damageEvents
      .map((e) => e.to)
      .filter()`, `damageEvents
      .map()`, `damageEvents.push()`, `dealers.has()`, `declaredBlockers()`, `defenderPlayerId()`, `eligibleCombatDamageDealers()`, `findObject()`, `ids.some()`, `makeStep()`, `next.objects.some()`, `next.players.find()`, `objectHasAbility()`, `placeObject()`, `powerOf()`, `state.combat.attackers.some()`, `state.objects.some()`, `steps.push()`, `syncCombatBlockers()`
- **Called by:** see module reverse index / flow diagrams
