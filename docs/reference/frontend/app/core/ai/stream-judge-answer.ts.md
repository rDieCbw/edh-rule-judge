# `frontend/src/app/core/ai/stream-judge-answer.ts`

Generated API reference. Symbols: **3**.

## Reverse call index (same-file)

- `buildProcessingResult` ← `streamJudgeMarkdownAnswer`
- `citationWarningFromFinalList` ← `streamJudgeMarkdownAnswer`
- `composeAnswerFromChronologyAndGloss` ← `streamJudgeMarkdownAnswer`
- `degradeAnswerForCitationWarning` ← `streamJudgeMarkdownAnswer`
- `enforceVerdictForCoverageRegime` ← `streamJudgeMarkdownAnswer`
- `extractThinkBlocks` ← `streamJudgeMarkdownAnswer`
- `filter` ← `streamJudgeMarkdownAnswer`
- `filterCitationsToAllowed` ← `runTier`, `streamJudgeMarkdownAnswer`
- `finalizeAuthoritativeCitations` ← `streamJudgeMarkdownAnswer`
- `generate` ← `streamJudgeMarkdownAnswer`
- `includes` ← `streamJudgeMarkdownAnswer`
- `isCancelled` ← `streamJudgeMarkdownAnswer`
- `map` ← `streamJudgeMarkdownAnswer`
- `markdownToJudgePayload` ← `streamJudgeMarkdownAnswer`
- `now` ← `streamJudgeMarkdownAnswer`
- `renderChronology` ← `streamJudgeMarkdownAnswer`
- `renderJudgeAnswerMarkdown` ← `streamJudgeMarkdownAnswer`
- `round` ← `streamJudgeMarkdownAnswer`
- `runTier` ← `streamJudgeMarkdownAnswer`
- `splitThinkingAndAnswerMarkdown` ← `streamJudgeMarkdownAnswer`
- `trim` ← `streamJudgeMarkdownAnswer`
- `validateCitationsByTier` ← `runTier`, `streamJudgeMarkdownAnswer`
- `validateExplanationAgainstTrail` ← `streamJudgeMarkdownAnswer`

## Symbols

### `StreamJudgeAnswerResult`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/stream-judge-answer.ts:38`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  /** Canonical Markdown only — raw model reasoning is discarded. */
  assistantMessage: string;
  markdown: string;
  /** Always empty; kept for call-site compatibility (not persisted in telemetry). */
  thinking: string;
  payload: JudgeAnswerPayload;
  citations: string[];
  citationWarning: string | null;
  coverageRegime: CoverageRegime;
  insufficientReason?: InsufficientReason;
  degraded: boolean;
  degradedReason: DegradedReason | null;
  answerSource: 'markdown_stream' | 'markdown_fallback';
  finishReason: string | null;
  processingResult: ProcessingResult | null;
  integrityOk: boolean | null;
  narrativeStepCount: number | null;
  rewritten: boolean;
  generatedChars: number;
  generationLatencyMs: number;
}`
- **Called by:** see module reverse index / flow diagrams

### `streamJudgeMarkdownAnswer`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/stream-judge-answer.ts:65`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `input`: `{
  runtime: LocalAiRuntimePort;
  messages: ChatMessage[];
  queryText: string;
  englishCanonicals: string[];
  glossarySeeds: string[];
  seeds: string[];
  ruleSetNodes: RulesGraphNode[];
  reachByRef: Record<string, RuleReachKind>;
  requiredChecks: string[];
  allowedCitationRefs: Set<string>;
  scope: AuditorScope;
  coverageRegime: CoverageRegime;
  insufficientReason?: InsufficientReason;
  engineAnswered?: boolean;
  hypothesisConditional?: boolean;
  hypothesisAssumptions?: string[];
  narrativeBundle?: NarrativeBundle | null;
  languageCode?: string;
  injectedRuleRefs?: string[];
  omittedPinRefs?: string[];
  trailCitedRuleRefs?: string[];
  resolutionStatus?: ResolveOutcome | null;
  trailValidationOk?: boolean;
  isCancelled?: () => boolean;
}`
- **Returns:** `AsyncGenerator<TurnEvent, StreamJudgeAnswerResult>`
- **Calls:** `(
          input.trailCitedRuleRefs ?? input.requiredChecks
        ).filter()`, `(input.hypothesisAssumptions ?? []).filter()`, `(input.hypothesisAssumptions ?? []).map()`, `(input.trailCitedRuleRefs ?? []).filter()`, `(input.trailCitedRuleRefs ?? input.requiredChecks).filter()`, `Math.round()`, `answerMarkdown.trim()`, `buildProcessingResult()`, `canonical.trim()`, `citationWarningFromFinalList()`, `composeAnswerFromChronologyAndGloss()`, `degradeAnswerForCitationWarning()`, `enforceVerdictForCoverageRegime()`, `extractThinkBlocks()`, `filterCitationsToAllowed()`, `finalizeAuthoritativeCitations()`, `input.isCancelled()`, `input.runtime.generate()`, `markdownToJudgePayload()`, `notes.filter()`, `payload.assumptions.includes()`, `payload.missingInfo.includes()`, `performance.now()`, `renderChronology()`, `renderJudgeAnswerMarkdown()`, `runTier()`, `splitThinkingAndAnswerMarkdown()`, `validateCitationsByTier()`, `validateExplanationAgainstTrail()`
- **Called by:** see module reverse index / flow diagrams

### `runTier`
- **Kind:** const-fn
- **File:** `frontend/src/app/core/ai/stream-judge-answer.ts:172`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `citations`: `string[]`
- **Returns:** `unknown`
- **Calls:** `filterCitationsToAllowed()`, `validateCitationsByTier()`
- **Called by:** `streamJudgeMarkdownAnswer`
