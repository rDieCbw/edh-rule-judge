# `frontend/src/app/core/ai/enrich-engine-explanation.ts`

Generated API reference. Symbols: **5**.

## Reverse call index (same-file)

- `add` ← `uniqueAssumptionLines`
- `baseProcessing` ← `enrichEngineExplanation`
- `Boolean` ← `enrichEngineExplanation`
- `buildDeterministicEnginePayload` ← `enrichEngineExplanation`
- `buildProcessingResult` ← `baseProcessing`, `enrichEngineExplanation`
- `citationWarningFromFinalList` ← `buildDeterministicEnginePayload`, `enrichEngineExplanation`
- `composeAnswerFromChronologyAndGloss` ← `enrichEngineExplanation`
- `explanationJsonSchema` ← `enrichEngineExplanation`
- `extractThinkBlocks` ← `enrichEngineExplanation`
- `filter` ← `baseProcessing`, `buildDeterministicEnginePayload`, `enrichEngineExplanation`
- `finalizeAuthoritativeCitations` ← `buildDeterministicEnginePayload`, `enrichEngineExplanation`
- `generate` ← `enrichEngineExplanation`
- `has` ← `uniqueAssumptionLines`
- `includes` ← `enrichEngineExplanation`
- `isCancelled` ← `enrichEngineExplanation`
- `join` ← `enrichEngineExplanation`
- `missingInfoNoteForCitationWarning` ← `buildDeterministicEnginePayload`, `enrichEngineExplanation`
- `now` ← `enrichEngineExplanation`
- `parseExplanationOutput` ← `enrichEngineExplanation`
- `push` ← `buildDeterministicEnginePayload`, `uniqueAssumptionLines`
- `renderChronology` ← `buildDeterministicEnginePayload`, `enrichEngineExplanation`
- `renderJudgeAnswerMarkdown` ← `buildDeterministicEnginePayload`, `enrichEngineExplanation`
- `round` ← `enrichEngineExplanation`
- `trim` ← `enrichEngineExplanation`, `uniqueAssumptionLines`
- `uniqueAssumptionLines` ← `buildDeterministicEnginePayload`
- `validateExplanationAgainstTrail` ← `enrichEngineExplanation`

## Symbols

### `EnrichEngineExplanationResult`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/enrich-engine-explanation.ts:34`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  assistantMessage: string;
  markdown: string;
  payload: JudgeAnswerPayload;
  citations: string[];
  citationWarning: string | null;
  coverageRegime: CoverageRegime;
  insufficientReason?: InsufficientReason;
  degraded: boolean;
  degradedReason: DegradedReason | null;
  answerSource: 'llm_enrichment' | 'deterministic_narrative' | 'deterministic_fallback';
  finishReason: string | null;
  processingResult: ProcessingResult;
  integrityOk: boolean;
  narrativeStepCount: number;
  rewritten: boolean;
  generatedChars: number;
  generationLatencyMs: number;
}`
- **Called by:** see module reverse index / flow diagrams

### `buildDeterministicEnginePayload`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/enrich-engine-explanation.ts:54`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `input`: `{
  bundle: NarrativeBundle;
  languageCode?: string;
  hypothesisConditional?: boolean;
  hypothesisAssumptions?: string[];
  /** Ambiguity / GameState assumptions shown in ## Assumptions. */
  assumptions?: string[];
  trailCitedRuleRefs?: string[];
  injectedRuleRefs?: string[];
  omittedPinRefs?: string[];
  scope: AuditorScope;
}`
- **Returns:** `{
  payload: JudgeAnswerPayload;
  markdown: string;
  citations: string[];
  citationWarning: string | null;
}`
- **Calls:** `(input.trailCitedRuleRefs ?? []).filter()`, `citationWarningFromFinalList()`, `finalizeAuthoritativeCitations()`, `missingInfo.push()`, `missingInfoNoteForCitationWarning()`, `renderChronology()`, `renderJudgeAnswerMarkdown()`, `uniqueAssumptionLines()`
- **Called by:** `enrichEngineExplanation`

### `uniqueAssumptionLines`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/enrich-engine-explanation.ts:111`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `lines`: `string[]`
- **Returns:** `string[]`
- **Calls:** `line.trim()`, `out.push()`, `seen.add()`, `seen.has()`
- **Called by:** `buildDeterministicEnginePayload`

### `enrichEngineExplanation`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/enrich-engine-explanation.ts:129`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `input`: `{
  runtime: LocalAiRuntimePort;
  messages: ChatMessage[];
  bundle: NarrativeBundle;
  languageCode?: string;
  hypothesisConditional?: boolean;
  hypothesisAssumptions?: string[];
  assumptions?: string[];
  trailCitedRuleRefs?: string[];
  injectedRuleRefs?: string[];
  omittedPinRefs?: string[];
  scope: AuditorScope;
  coverageRegime: CoverageRegime;
  insufficientReason?: InsufficientReason;
  resolutionStatus?: ResolveOutcome | null;
  trailValidationOk?: boolean;
  isCancelled?: () => boolean;
}`
- **Returns:** `Promise<EnrichEngineExplanationResult>`
- **Calls:** `(input.trailCitedRuleRefs ?? []).filter()`, `Boolean()`, `Math.round()`, `baseProcessing()`, `buildDeterministicEnginePayload()`, `buildProcessingResult()`, `chronologyText.trim()`, `citationWarningFromFinalList()`, `composeAnswerFromChronologyAndGloss()`, `explanationJsonSchema()`, `extractThinkBlocks()`, `finalizeAuthoritativeCitations()`, `input.isCancelled()`, `input.runtime.generate()`, `limitations.join()`, `markdown.trim()`, `missingInfoNoteForCitationWarning()`, `parseExplanationOutput()`, `payload.missingInfo.includes()`, `performance.now()`, `raw.trim()`, `renderChronology()`, `renderJudgeAnswerMarkdown()`, `validateExplanationAgainstTrail()`
- **Called by:** see module reverse index / flow diagrams

### `baseProcessing`
- **Kind:** const-fn
- **File:** `frontend/src/app/core/ai/enrich-engine-explanation.ts:155`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `args`: `{
    explanationStatus: ProcessingResult['explanation']['status'];
    integrityOk: boolean;
    generation: ProcessingResult['generation'];
    finalAnswerSource: FinalAnswerSource;
    citations: string[];
  }`
- **Returns:** `ProcessingResult`
- **Calls:** `(input.trailCitedRuleRefs ?? []).filter()`, `buildProcessingResult()`
- **Called by:** `enrichEngineExplanation`
