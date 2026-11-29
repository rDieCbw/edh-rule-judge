# `frontend/src/app/core/engine/answer-integrity/compose-answer.ts`

Generated API reference. Symbols: **8**.

## Reverse call index (same-file)

- `add` ← `finalizeAuthoritativeCitations`
- `filter` ← `buildProcessingResult`, `citationWarningFromFinalList`, `finalizeAuthoritativeCitations`
- `has` ← `buildProcessingResult`, `citationWarningFromFinalList`, `finalizeAuthoritativeCitations`
- `includes` ← `buildProcessingResult`, `composeAnswerFromChronologyAndGloss`
- `join` ← `composeAnswerFromChronologyAndGloss`
- `map` ← `buildProcessingResult`, `citationWarningFromFinalList`, `composeAnswerFromChronologyAndGloss`, `finalizeAuthoritativeCitations`
- `normRef` ← `buildProcessingResult`, `citationWarningFromFinalList`, `finalizeAuthoritativeCitations`
- `push` ← `composeAnswerFromChronologyAndGloss`, `finalizeAuthoritativeCitations`
- `renderChronology` ← `composeAnswerFromChronologyAndGloss`
- `replace` ← `buildProcessingResult`, `finalizeAuthoritativeCitations`, `normRef`
- `startsWith` ← `buildProcessingResult`, `finalizeAuthoritativeCitations`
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
- **Called by:** `finalizeAuthoritativeCitations`, `buildProcessingResult`, `citationWarningFromFinalList`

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
- **Calls:** `available.has()`, `finalKeys.has()`, `input.availableTextRefs
      .map()`, `input.availableTextRefs
      .map(normRef)
      .filter()`, `input.finalCitations.map()`, `input.omittedPinRefs.map()`, `input.omittedPinRefs.map(normRef).includes()`, `input.requiredTrailRefs
    .map((r) => r.replace(/^CR\s+/i, '').trim())
    .filter()`, `input.requiredTrailRefs
    .map()`, `missing.map()`, `normRef()`, `r.replace()`, `r.replace(/^CR\s+/i, '').trim()`, `r.startsWith()`, `requiredAvailable.filter()`
- **Called by:** see module reverse index / flow diagrams

### `citationWarningFromFinalList`
- **Kind:** function
- **File:** `frontend/src/app/core/engine/answer-integrity/compose-answer.ts:183`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `citations`: `string[]`
  - `opts`: `{ scope: 'local' | 'global'; requiredTrailRefs: string[] }`
- **Returns:** `string | null`
- **Calls:** `citations.map()`, `keys.has()`, `normRef()`, `opts.requiredTrailRefs.filter()`
- **Called by:** see module reverse index / flow diagrams
