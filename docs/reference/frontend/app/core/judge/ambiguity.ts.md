# `frontend/src/app/core/judge/ambiguity.ts`

Generated API reference. Symbols: **6**.

## Reverse call index (same-file)

- `add` ← `uniqueSlots`
- `Boolean` ← `parseAmbiguityVsPlanResult`
- `filter` ← `parseAmbiguityVsPlanResult`, `rejectImpossibleCombatRoleAssumptions`
- `has` ← `uniqueSlots`
- `indexOf` ← `parseAmbiguityVsPlanResult`
- `isArray` ← `parseAmbiguityVsPlanResult`
- `isImpossibleAttackBlockAssumption` ← `rejectImpossibleCombatRoleAssumptions`
- `lastIndexOf` ← `parseAmbiguityVsPlanResult`
- `parse` ← `parseAmbiguityVsPlanResult`
- `push` ← `rejectImpossibleCombatRoleAssumptions`, `uniqueSlots`
- `rejectImpossibleCombatRoleAssumptions` ← `parseAmbiguityVsPlanResult`
- `slice` ← `parseAmbiguityVsPlanResult`
- `some` ← `rejectImpossibleCombatRoleAssumptions`
- `test` ← `isImpossibleAttackBlockAssumption`
- `toLowerCase` ← `isImpossibleAttackBlockAssumption`, `uniqueSlots`
- `trim` ← `parseAmbiguityVsPlanResult`, `uniqueSlots`
- `uniqueSlots` ← `rejectImpossibleCombatRoleAssumptions`

## Symbols

### `AmbiguityAnalysis`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/judge/ambiguity.ts:1`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  needsClarify: boolean;
  /** Canonical clarifying questions in English — localized by the LLM. */
  questions: string[];
  /** Canonical assumptions in English — localized/restated by the LLM. */
  assumptions: string[];
  missingSlots?: string[];
}`
- **Called by:** see module reverse index / flow diagrams

### `ambiguityFromClassify`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/ambiguity.ts:11`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `input`: `{
  needsClarify: boolean;
  questions: string[];
  assumptions: string[];
}`
- **Returns:** `AmbiguityAnalysis`
- **Calls:** *(none in body)*
- **Called by:** see module reverse index / flow diagrams

### `parseAmbiguityVsPlanResult`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/ambiguity.ts:24`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `raw`: `string`
- **Returns:** `AmbiguityAnalysis`
- **Calls:** `Array.isArray()`, `Boolean()`, `JSON.parse()`, `parsed.assumptions.filter()`, `parsed.missingSlots.filter()`, `parsed.questions.filter()`, `raw.trim()`, `rejectImpossibleCombatRoleAssumptions()`, `trimmed.indexOf()`, `trimmed.lastIndexOf()`, `trimmed.slice()`
- **Called by:** see module reverse index / flow diagrams

### `rejectImpossibleCombatRoleAssumptions`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/ambiguity.ts:68`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `analysis`: `AmbiguityAnalysis`
- **Returns:** `AmbiguityAnalysis`
- **Calls:** `analysis.assumptions.filter()`, `analysis.assumptions.some()`, `isImpossibleAttackBlockAssumption()`, `questions.push()`, `uniqueSlots()`
- **Called by:** `parseAmbiguityVsPlanResult`

### `isImpossibleAttackBlockAssumption`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/ambiguity.ts:99`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `text`: `string`
- **Returns:** `boolean`
- **Calls:** `/\b(are|is|being)\b/.test()`, `/\band\b/.test()`, `/\battack(?:ing|ers?)?\b/.test()`, `/\bblock(?:ing|ers?)?\b/.test()`, `/\bboth\b/.test()`, `/\bdefend(?:ing|ers?)?\b/.test()`, `/\bvs\b|\bversus\b|\bagainst\b/.test()`, `text.toLowerCase()`
- **Called by:** `rejectImpossibleCombatRoleAssumptions`

### `uniqueSlots`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/ambiguity.ts:116`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `slots`: `string[]`
- **Returns:** `string[]`
- **Calls:** `out.push()`, `s.trim()`, `s.trim().toLowerCase()`, `seen.add()`, `seen.has()`
- **Called by:** `rejectImpossibleCombatRoleAssumptions`
