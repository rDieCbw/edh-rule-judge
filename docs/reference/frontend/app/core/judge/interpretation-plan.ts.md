# `frontend/src/app/core/judge/interpretation-plan.ts`

Generated API reference. Symbols: **3**.

## Reverse call index (same-file)

- `flatMap` ← `flattenPhases`
- `flattenPhases` ← `parseAndValidateInterpretationPlan`
- `get` ← `normalizeStep`
- `has` ← `normalizeStep`
- `indexOf` ← `parseAndValidateInterpretationPlan`
- `isArray` ← `normalizeStep`, `parseAndValidateInterpretationPlan`
- `lastIndexOf` ← `parseAndValidateInterpretationPlan`
- `map` ← `parseAndValidateInterpretationPlan`
- `normalizeStep` ← `parseAndValidateInterpretationPlan`
- `parse` ← `parseAndValidateInterpretationPlan`
- `push` ← `normalizeStep`, `parseAndValidateInterpretationPlan`
- `slice` ← `parseAndValidateInterpretationPlan`
- `String` ← `parseAndValidateInterpretationPlan`
- `toLowerCase` ← `normalizeStep`, `parseAndValidateInterpretationPlan`
- `trim` ← `normalizeStep`, `parseAndValidateInterpretationPlan`

## Symbols

### `normalizeStep`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/interpretation-plan.ts:7`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `item`: `unknown`
  - `allowed`: `Set<string>`
  - `allowedOriginal`: `Map<string, string>`
- **Returns:** `InterpretationPlanStep | null`
- **Calls:** `Array.isArray()`, `allowed.has()`, `allowedOriginal.get()`, `label.trim()`, `ref.trim()`, `ref.trim().toLowerCase()`, `ruleRefs.push()`
- **Called by:** `parseAndValidateInterpretationPlan`

### `flattenPhases`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/interpretation-plan.ts:36`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `phases`: `InterpretationPlanPhase[]`
- **Returns:** `InterpretationPlanStep[]`
- **Calls:** `phases.flatMap()`
- **Called by:** `parseAndValidateInterpretationPlan`

### `parseAndValidateInterpretationPlan`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/interpretation-plan.ts:43`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `raw`: `string`
  - `allowedRuleRefs`: `ReadonlySet<string>`
- **Returns:** `InterpretationPlan`
- **Calls:** `Array.isArray()`, `JSON.parse()`, `String()`, `[...allowedRuleRefs].map()`, `flattenPhases()`, `idRaw.trim()`, `labelRaw.trim()`, `normalizeStep()`, `noteRaw.trim()`, `phases.push()`, `r.trim()`, `r.trim().toLowerCase()`, `raw.trim()`, `steps.push()`, `trimmed.indexOf()`, `trimmed.lastIndexOf()`, `trimmed.slice()`
- **Called by:** see module reverse index / flow diagrams
