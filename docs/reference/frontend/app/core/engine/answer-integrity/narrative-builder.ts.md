# `frontend/src/app/core/engine/answer-integrity/narrative-builder.ts`

Generated API reference. Symbols: **6**.

## Reverse call index (same-file)

- `asMutation` ← `mapStep`
- `damageDealtFacts` ← `mapStep`
- `isArray` ← `damageDealtFacts`
- `mapStep` ← `buildNarrativeFromTrail`
- `push` ← `allDamageEventsFromBundle`, `buildNarrativeFromTrail`, `damageDealtFacts`, `destroyedObjectIdsInOrder`, `mapStep`
- `some` ← `damageDealtFacts`

## Symbols

### `asMutation`
- **Kind:** function
- **File:** `frontend/src/app/core/engine/answer-integrity/narrative-builder.ts:14`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `step`: `ResolutionStep`
- **Returns:** `ResolutionMutation | Record<string, unknown> | undefined`
- **Calls:** *(none in body)*
- **Called by:** `mapStep`

### `damageDealtFacts`
- **Kind:** function
- **File:** `frontend/src/app/core/engine/answer-integrity/narrative-builder.ts:20`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `mutation`: `Record<string, unknown>`
  - `finalCombat`: `ResolutionTrail['finalState']['combat']`
- **Returns:** `NarrativeFact[]`
- **Calls:** `Array.isArray()`, `facts.push()`, `finalCombat?.attackers.some()`
- **Called by:** `mapStep`

### `mapStep`
- **Kind:** function
- **File:** `frontend/src/app/core/engine/answer-integrity/narrative-builder.ts:67`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `step`: `ResolutionStep`
  - `trail`: `ResolutionTrail`
- **Returns:** `NarrativeStep | null`
- **Calls:** `asMutation()`, `damageDealtFacts()`, `facts.push()`
- **Called by:** `buildNarrativeFromTrail`

### `buildNarrativeFromTrail`
- **Kind:** function
- **File:** `frontend/src/app/core/engine/answer-integrity/narrative-builder.ts:171`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `input`: `BuildNarrativeInput`
- **Returns:** `NarrativeBundle`
- **Calls:** `mapStep()`, `steps.push()`
- **Called by:** see module reverse index / flow diagrams

### `allDamageEventsFromBundle`
- **Kind:** function
- **File:** `frontend/src/app/core/engine/answer-integrity/narrative-builder.ts:191`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `bundle`: `NarrativeBundle`
- **Returns:** `Array<{ from: string; to: string; amount: number; stepId: string }>`
- **Calls:** `out.push()`
- **Called by:** see module reverse index / flow diagrams

### `destroyedObjectIdsInOrder`
- **Kind:** function
- **File:** `frontend/src/app/core/engine/answer-integrity/narrative-builder.ts:212`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `bundle`: `NarrativeBundle`
- **Returns:** `string[]`
- **Calls:** `ids.push()`
- **Called by:** see module reverse index / flow diagrams
