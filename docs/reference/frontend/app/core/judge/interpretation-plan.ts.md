# `frontend/src/app/core/judge/interpretation-plan.ts`

Generated API reference. Symbols: **1**.

## Reverse call index (same-file)

- `get` ← `parseAndValidateInterpretationPlan`
- `has` ← `parseAndValidateInterpretationPlan`
- `indexOf` ← `parseAndValidateInterpretationPlan`
- `isArray` ← `parseAndValidateInterpretationPlan`
- `lastIndexOf` ← `parseAndValidateInterpretationPlan`
- `map` ← `parseAndValidateInterpretationPlan`
- `parse` ← `parseAndValidateInterpretationPlan`
- `push` ← `parseAndValidateInterpretationPlan`
- `slice` ← `parseAndValidateInterpretationPlan`
- `toLowerCase` ← `parseAndValidateInterpretationPlan`
- `trim` ← `parseAndValidateInterpretationPlan`

## Symbols

### `parseAndValidateInterpretationPlan`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/interpretation-plan.ts:4`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `raw`: `string`
  - `allowedRuleRefs`: `ReadonlySet<string>`
- **Returns:** `InterpretationPlan`
- **Calls:** `Array.isArray()`, `JSON.parse()`, `[...allowedRuleRefs].map()`, `allowed.has()`, `allowedOriginal.get()`, `label.trim()`, `r.trim()`, `r.trim().toLowerCase()`, `raw.trim()`, `ref.trim()`, `ref.trim().toLowerCase()`, `ruleRefs.push()`, `steps.push()`, `trimmed.indexOf()`, `trimmed.lastIndexOf()`, `trimmed.slice()`
- **Called by:** see module reverse index / flow diagrams
