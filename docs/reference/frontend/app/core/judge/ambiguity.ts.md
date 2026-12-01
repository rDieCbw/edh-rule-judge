# `frontend/src/app/core/judge/ambiguity.ts`

Generated API reference. Symbols: **13**.

## Reverse call index (same-file)

- `abilityPhraseRegex` ← `findLexiconMentions`, `replaceAbilityPhrase`
- `add` ← `uniqueLower`, `uniqueSlots`
- `Boolean` ← `parseAmbiguityVsPlanResult`
- `charAt` ← `replaceAbilityPhrase`
- `exec` ← `findLexiconMentions`
- `filter` ← `parseAmbiguityVsPlanResult`, `reconcileAssumptionsWithGroundedKeywords`, `rejectImpossibleCombatRoleAssumptions`
- `findLexiconMentions` ← `reconcileAssumptionsWithGroundedKeywords`
- `from` ← `findLexiconMentions`
- `has` ← `reconcileAssumptionsWithGroundedKeywords`, `uniqueLower`, `uniqueSlots`
- `includes` ← `findLexiconMentions`, `reconcileAssumptionsWithGroundedKeywords`
- `indexOf` ← `parseAmbiguityVsPlanResult`
- `isArray` ← `extractKeywordAbilityLexiconFromResearch`, `parseAmbiguityVsPlanResult`
- `isImpossibleAttackBlockAssumption` ← `rejectImpossibleCombatRoleAssumptions`
- `lastIndexOf` ← `parseAmbiguityVsPlanResult`
- `map` ← `reconcileAssumptionsWithGroundedKeywords`
- `parse` ← `parseAmbiguityVsPlanResult`
- `push` ← `extractKeywordAbilityLexiconFromResearch`, `findLexiconMentions`, `reconcileAssumptionsWithGroundedKeywords`, `rejectImpossibleCombatRoleAssumptions`, `uniqueLower`, `uniqueSlots`
- `rejectImpossibleCombatRoleAssumptions` ← `parseAmbiguityVsPlanResult`
- `replace` ← `abilityPhraseRegex`, `extractKeywordAbilityLexiconFromResearch`, `reconcileAssumptionsWithGroundedKeywords`, `replaceAbilityPhrase`
- `replaceAbilityPhrase` ← `reconcileAssumptionsWithGroundedKeywords`
- `slice` ← `parseAmbiguityVsPlanResult`, `replaceAbilityPhrase`
- `some` ← `rejectImpossibleCombatRoleAssumptions`
- `sort` ← `findLexiconMentions`, `reconcileAssumptionsWithGroundedKeywords`
- `test` ← `isImpossibleAttackBlockAssumption`
- `toLowerCase` ← `abilityPhraseRegex`, `findLexiconMentions`, `isImpossibleAttackBlockAssumption`, `uniqueLower`, `uniqueSlots`
- `toUpperCase` ← `replaceAbilityPhrase`
- `trim` ← `abilityPhraseRegex`, `extractKeywordAbilityLexiconFromResearch`, `parseAmbiguityVsPlanResult`, `reconcileAssumptionsWithGroundedKeywords`, `uniqueLower`, `uniqueSlots`
- `uniqueLower` ← `extractKeywordAbilityLexiconFromResearch`, `reconcileAssumptionsWithGroundedKeywords`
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

### `AssumptionReconcileResult`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/judge/ambiguity.ts:130`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  assumptions: string[];
  /** Ability phrase substitutions applied (lowercase). */
  replaced: Array<{ from: string; to: string }>;
}`
- **Called by:** see module reverse index / flow diagrams

### `reconcileAssumptionsWithGroundedKeywords`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/ambiguity.ts:142`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `assumptions`: `string[]`
  - `input`: `{
    groundedCanonicals: string[];
    abilityLexicon: string[];
  }`
- **Returns:** `AssumptionReconcileResult`
- **Calls:** `findLexiconMentions()`, `grounded.filter()`, `groundedSet.has()`, `mentionedSet.has()`, `mentions
      .filter((m) => !groundedSet.has(m.phrase))
      .map()`, `mentions
      .filter()`, `mentions.map()`, `out.push()`, `replaceAbilityPhrase()`, `replaced.push()`, `text.replace()`, `text.replace(/\s{2,}/g, ' ').replace()`, `text.replace(/\s{2,}/g, ' ').replace(/\s+([,.;:])/g, '$1').trim()`, `ungroundedUnique.includes()`, `ungroundedUnique.push()`, `uniqueLower()`, `uniqueLower(input.abilityLexicon).sort()`
- **Called by:** see module reverse index / flow diagrams

### `extractKeywordAbilityLexiconFromResearch`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/ambiguity.ts:203`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `researchResults`: `Array<{
    name: string;
    args: Record<string, unknown>;
    ok: boolean;
    result?: unknown;
  }>`
- **Returns:** `string[]`
- **Calls:** `Array.isArray()`, `item.trim()`, `out.push()`, `rawName.trim()`, `rawName.trim().replace()`, `uniqueLower()`
- **Called by:** see module reverse index / flow diagrams

### `uniqueLower`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/ambiguity.ts:238`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `values`: `string[]`
- **Returns:** `string[]`
- **Calls:** `out.push()`, `seen.add()`, `seen.has()`, `v.trim()`, `v.trim().toLowerCase()`
- **Called by:** `reconcileAssumptionsWithGroundedKeywords`, `extractKeywordAbilityLexiconFromResearch`

### `findLexiconMentions`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/ambiguity.ts:252`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `text`: `string`
  - `lexiconSortedLongestFirst`: `string[]`
- **Returns:** `Array<{ phrase: string; index: number }>`
- **Calls:** `Array.from()`, `abilityPhraseRegex()`, `global.exec()`, `hits.push()`, `hits.sort()`, `re.flags.includes()`, `text.toLowerCase()`
- **Called by:** `reconcileAssumptionsWithGroundedKeywords`

### `abilityPhraseRegex`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/ambiguity.ts:290`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `phrase`: `string`
- **Returns:** `RegExp`
- **Calls:** `phrase
    .trim()`, `phrase
    .trim()
    .toLowerCase()`, `phrase
    .trim()
    .toLowerCase()
    .replace()`, `phrase
    .trim()
    .toLowerCase()
    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    .replace()`
- **Called by:** `findLexiconMentions`, `replaceAbilityPhrase`

### `replaceAbilityPhrase`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/ambiguity.ts:299`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `text`: `string`
  - `fromPhrase`: `string`
  - `toPhrase`: `string`
- **Returns:** `string`
- **Calls:** `abilityPhraseRegex()`, `match[0].toUpperCase()`, `text.replace()`, `text.replace(re, '').replace()`, `toPhrase.charAt()`, `toPhrase.charAt(0).toUpperCase()`, `toPhrase.slice()`
- **Called by:** `reconcileAssumptionsWithGroundedKeywords`
