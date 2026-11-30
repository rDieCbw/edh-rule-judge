# `frontend/src/app/core/engine/answer-integrity/compose-answer.ts`

Generated API reference. Symbols: **12**.

## Reverse call index (same-file)

- `add` ← `finalizeAuthoritativeCitations`
- `citationSatisfiesRequired` ← `filterUnsatisfiedRequiredRefs`
- `filter` ← `buildProcessingResult`, `filterUnsatisfiedRequiredRefs`, `finalizeAuthoritativeCitations`
- `filterUnsatisfiedRequiredRefs` ← `buildProcessingResult`, `citationWarningFromFinalList`
- `has` ← `buildProcessingResult`, `citationSatisfiesRequired`, `finalizeAuthoritativeCitations`
- `includes` ← `buildProcessingResult`, `composeAnswerFromChronologyAndGloss`
- `isChapterHeaderRef` ← `buildProcessingResult`, `citationSatisfiesRequired`, `filterUnsatisfiedRequiredRefs`
- `join` ← `composeAnswerFromChronologyAndGloss`
- `map` ← `buildProcessingResult`, `composeAnswerFromChronologyAndGloss`, `filterUnsatisfiedRequiredRefs`, `finalizeAuthoritativeCitations`
- `normRef` ← `buildProcessingResult`, `citationSatisfiesRequired`, `finalizeAuthoritativeCitations`, `isChapterHeaderRef`
- `push` ← `composeAnswerFromChronologyAndGloss`, `finalizeAuthoritativeCitations`
- `renderChronology` ← `composeAnswerFromChronologyAndGloss`
- `replace` ← `buildProcessingResult`, `finalizeAuthoritativeCitations`, `isChapterHeaderRef`, `normRef`
- `startsWith` ← `buildProcessingResult`, `citationSatisfiesRequired`, `finalizeAuthoritativeCitations`
- `test` ← `citationSatisfiesRequired`, `isChapterHeaderRef`
- `toLowerCase` ← `normRef`
- `trim` ← `buildProcessingResult`, `composeAnswerFromChronologyAndGloss`, `finalizeAuthoritativeCitations`, `normRef`

## Symbols

### `ComposeAnswerInput`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/engine/answer-integrity/compose-answer.ts:11`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  bundle: NarrativeBundle;
  gloss: string;
  languageCode?: string;
  integrity: IntegrityValidation;
  /** When integrity failed after retries — drop gloss. */
  chronologyOnly?: boolean;
  verdict: JudgeAnswerPayload['verdict'];
  assumptions: string[];
  citations: string[];
  missingInfo: string[];
  limits?: string;
}`
- **Called by:** see module reverse index / flow diagrams

### `ComposeAnswerResult`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/engine/answer-integrity/compose-answer.ts:25`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  payload: JudgeAnswerPayload;
  chronologyMarkdown: string;
  processingExplanationStatus: ProcessingResult['explanation']['status'];
}`
- **Called by:** see module reverse index / flow diagrams

### `composeAnswerFromChronologyAndGloss`
- **Kind:** function
- **File:** `frontend/src/app/core/engine/answer-integrity/compose-answer.ts:32`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `input`: `ComposeAnswerInput`
- **Returns:** `ComposeAnswerResult`
- **Calls:** `input.gloss.trim()`, `input.integrity.violations
      .map((v) => v.code)
      .join()`, `input.integrity.violations
      .map()`, `missingInfo.includes()`, `missingInfo.push()`, `renderChronology()`
- **Called by:** see module reverse index / flow diagrams

### `BuildProcessingResultInput`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/engine/answer-integrity/compose-answer.ts:74`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  resolutionStatus: ResolveOutcome;
  trailValidationOk: boolean;
  explanationStatus: ProcessingResult['explanation']['status'];
  integrityOk?: boolean;
  coverageRegime: CoverageRegime;
  finalCitations: string[];
  requiredTrailRefs: string[];
  availableTextRefs: string[];
  omittedPinRefs: string[];
  generation?: ProcessingResult['generation'];
  finalAnswerSource?: ProcessingResult['output']['finalAnswerSource'];
}`
- **Called by:** see module reverse index / flow diagrams

### `normRef`
- **Kind:** function
- **File:** `frontend/src/app/core/engine/answer-integrity/compose-answer.ts:88`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `r`: `string`
- **Returns:** `string`
- **Calls:** `r.replace()`, `r.replace(/^CR\s+/i, '').trim()`, `r.replace(/^CR\s+/i, '').trim().toLowerCase()`
- **Called by:** `finalizeAuthoritativeCitations`, `buildProcessingResult`, `isChapterHeaderRef`, `citationSatisfiesRequired`

### `finalizeAuthoritativeCitations`
- **Kind:** function
- **File:** `frontend/src/app/core/engine/answer-integrity/compose-answer.ts:93`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `input`: `{
  trailCitedRuleRefs: string[];
  llmCitations: string[];
  injectedRuleRefs: string[];
  omittedPinRefs: string[];
}`
- **Returns:** `string[]`
- **Calls:** `available.has()`, `c.replace()`, `c.replace(/^CR\s+/i, '').trim()`, `input.injectedRuleRefs
      .map()`, `input.injectedRuleRefs
      .map(normRef)
      .filter()`, `input.llmCitations
    .map((c) => c.replace(/^CR\s+/i, '').trim())
    .filter()`, `input.llmCitations
    .map()`, `input.omittedPinRefs.map()`, `input.trailCitedRuleRefs
    .map((r) => r.replace(/^CR\s+/i, '').trim())
    .filter()`, `input.trailCitedRuleRefs
    .map()`, `normRef()`, `omitted.has()`, `out.push()`, `r.replace()`, `r.replace(/^CR\s+/i, '').trim()`, `r.startsWith()`, `seen.add()`, `seen.has()`
- **Called by:** see module reverse index / flow diagrams

### `buildProcessingResult`
- **Kind:** function
- **File:** `frontend/src/app/core/engine/answer-integrity/compose-answer.ts:124`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `input`: `BuildProcessingResultInput`
- **Returns:** `ProcessingResult`
- **Calls:** `available.has()`, `filterUnsatisfiedRequiredRefs()`, `input.availableTextRefs
      .map()`, `input.availableTextRefs
      .map(normRef)
      .filter()`, `input.omittedPinRefs.map()`, `input.omittedPinRefs.map(normRef).includes()`, `input.requiredTrailRefs
    .map((r) => r.replace(/^CR\s+/i, '').trim())
    .filter()`, `input.requiredTrailRefs
    .map()`, `isChapterHeaderRef()`, `missing.map()`, `normRef()`, `r.replace()`, `r.replace(/^CR\s+/i, '').trim()`, `r.startsWith()`
- **Called by:** see module reverse index / flow diagrams

### `isChapterHeaderRef`
- **Kind:** function
- **File:** `frontend/src/app/core/engine/answer-integrity/compose-answer.ts:188`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `ref`: `string`
- **Returns:** `boolean`
- **Calls:** `/^\d{3}(\.\d+)*$/.test()`, `normRef()`, `normRef(ref).replace()`
- **Called by:** `buildProcessingResult`, `citationSatisfiesRequired`, `filterUnsatisfiedRequiredRefs`

### `citationSatisfiesRequired`
- **Kind:** function
- **File:** `frontend/src/app/core/engine/answer-integrity/compose-answer.ts:199`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `required`: `string`
  - `citationKeys`: `Set<string>`
- **Returns:** `boolean`
- **Calls:** `c.startsWith()`, `citationKeys.has()`, `deathFamily.test()`, `isChapterHeaderRef()`, `normRef()`
- **Called by:** `filterUnsatisfiedRequiredRefs`

### `filterUnsatisfiedRequiredRefs`
- **Kind:** function
- **File:** `frontend/src/app/core/engine/answer-integrity/compose-answer.ts:233`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `requiredTrailRefs`: `string[]`
  - `citations`: `string[]`
- **Returns:** `string[]`
- **Calls:** `citationSatisfiesRequired()`, `citations.map()`, `isChapterHeaderRef()`, `requiredTrailRefs.filter()`
- **Called by:** `buildProcessingResult`, `citationWarningFromFinalList`

### `citationWarningFromFinalList`
- **Kind:** function
- **File:** `frontend/src/app/core/engine/answer-integrity/compose-answer.ts:244`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `citations`: `string[]`
  - `opts`: `{ scope: 'local' | 'global'; requiredTrailRefs: string[] }`
- **Returns:** `string | null`
- **Calls:** `filterUnsatisfiedRequiredRefs()`
- **Called by:** see module reverse index / flow diagrams

### `missingInfoNoteForCitationWarning`
- **Kind:** function
- **File:** `frontend/src/app/core/engine/answer-integrity/compose-answer.ts:262`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `warning`: `string | null`
- **Returns:** `string | null`
- **Calls:** *(none in body)*
- **Called by:** see module reverse index / flow diagrams
