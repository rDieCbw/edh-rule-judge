# `frontend/src/app/core/engine/answer-integrity/chronology-render.ts`

Generated API reference. Symbols: **8**.

## Reverse call index (same-file)

- `filter` ← `renderCombatDamage`
- `find` ← `renderAdvance`, `renderCombatDamage`, `renderSba`
- `join` ← `renderChronology`, `renderCombatDamage`
- `langOf` ← `renderChronology`
- `map` ← `renderChronology`
- `push` ← `renderCombatDamage`
- `renderAdvance` ← `renderStep`
- `renderCombatDamage` ← `renderStep`
- `renderPriority` ← `renderStep`
- `renderSba` ← `renderStep`
- `renderStep` ← `renderChronology`
- `some` ← `renderCombatDamage`
- `startsWith` ← `langOf`
- `toLowerCase` ← `langOf`

## Symbols

### `ChronologyLanguage`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/engine/answer-integrity/chronology-render.ts:3`
- **Export:** yes
- **Visibility:** public
- **Returns:** `'en' | 'pt'`
- **Called by:** see module reverse index / flow diagrams

### `langOf`
- **Kind:** function
- **File:** `frontend/src/app/core/engine/answer-integrity/chronology-render.ts:5`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `code`: `string | undefined`
- **Returns:** `ChronologyLanguage`
- **Calls:** `code.toLowerCase()`, `code.toLowerCase().startsWith()`
- **Called by:** `renderChronology`

### `renderCombatDamage`
- **Kind:** function
- **File:** `frontend/src/app/core/engine/answer-integrity/chronology-render.ts:12`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `step`: `NarrativeStep`
  - `lang`: `ChronologyLanguage`
- **Returns:** `string`
- **Calls:** `lines.join()`, `lines.push()`, `step.facts.filter()`, `step.facts.find()`, `step.facts.some()`
- **Called by:** `renderStep`

### `renderSba`
- **Kind:** function
- **File:** `frontend/src/app/core/engine/answer-integrity/chronology-render.ts:65`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `step`: `NarrativeStep`
  - `lang`: `ChronologyLanguage`
- **Returns:** `string`
- **Calls:** `step.facts.find()`
- **Called by:** `renderStep`

### `renderPriority`
- **Kind:** function
- **File:** `frontend/src/app/core/engine/answer-integrity/chronology-render.ts:81`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `lang`: `ChronologyLanguage`
- **Returns:** `string`
- **Calls:** *(none in body)*
- **Called by:** `renderStep`

### `renderAdvance`
- **Kind:** function
- **File:** `frontend/src/app/core/engine/answer-integrity/chronology-render.ts:87`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `step`: `NarrativeStep`
  - `lang`: `ChronologyLanguage`
- **Returns:** `string`
- **Calls:** `step.facts.find()`
- **Called by:** `renderStep`

### `renderStep`
- **Kind:** function
- **File:** `frontend/src/app/core/engine/answer-integrity/chronology-render.ts:96`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `step`: `NarrativeStep`
  - `lang`: `ChronologyLanguage`
- **Returns:** `string`
- **Calls:** `renderAdvance()`, `renderCombatDamage()`, `renderPriority()`, `renderSba()`
- **Called by:** `renderChronology`

### `renderChronology`
- **Kind:** function
- **File:** `frontend/src/app/core/engine/answer-integrity/chronology-render.ts:115`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `bundle`: `NarrativeBundle`
  - `languageCode`: `string` — (optional)
- **Returns:** `string`
- **Calls:** `[header, ...bullets, '', finalHeader, ...finals].join()`, `bundle.finalObjects.map()`, `bundle.steps.map()`, `langOf()`, `renderStep()`
- **Called by:** see module reverse index / flow diagrams
