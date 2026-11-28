# `frontend/src/app/core/ai/agent-orchestrator.service.ts`

Generated API reference. Symbols: **19**.

## Reverse call index (same-file)

- `add` ← `AgentOrchestratorService.cancelTurn`, `AgentOrchestratorService.submitTurn`, `pickGlossaryRuleId`
- `ambiguityFromClassify` ← `AgentOrchestratorService.submitTurn`
- `answerJsonSchema` ← `produceStructuredJudgeAnswer`
- `auditRuleCoverage` ← `AgentOrchestratorService.submitTurn`
- `begin` ← `AgentOrchestratorService.submitTurn`
- `bind` ← `AgentOrchestratorService.submitTurn`
- `Boolean` ← `AgentOrchestratorService.submitTurn`
- `buildAmbiguityVsPlanPrompt` ← `AgentOrchestratorService.submitTurn`
- `buildClarifyLocalizePrompt` ← `AgentOrchestratorService.submitTurn`
- `buildFallbackInterpretationPlan` ← `AgentOrchestratorService.submitTurn`
- `buildHintTokenSet` ← `AgentOrchestratorService.submitTurn`
- `buildJudgeSystemPrompt` ← `AgentOrchestratorService.submitTurn`
- `buildOutOfScopeLocalizePrompt` ← `AgentOrchestratorService.submitTurn`
- `buildPhasedInterpretationPlanFromTrail` ← `AgentOrchestratorService.submitTurn`
- `clarifyFallbackMessage` ← `AgentOrchestratorService.submitTurn`
- `classify` ← `AgentOrchestratorService.submitTurn`
- `collectGenerate` ← `AgentOrchestratorService.submitTurn`, `localizeOrFallback`
- `collectGlossaryGrounding` ← `AgentOrchestratorService.submitTurn`
- `collectText` ← `AgentOrchestratorService.submitTurn`
- `collectTextWithMeta` ← `generateOnce`, `produceStructuredJudgeAnswer`
- `degradeAnswerForCitationWarning` ← `produceStructuredJudgeAnswer`
- `delete` ← `AgentOrchestratorService.submitTurn`
- `emit` ← `AgentOrchestratorService.submitTurn`, `begin`
- `endSpan` ← `AgentOrchestratorService.submitTurn`
- `enforceVerdictForCoverageRegime` ← `produceStructuredJudgeAnswer`
- `ensureLoaded` ← `AgentOrchestratorService.submitTurn`
- `ensureRemoteTools` ← `AgentOrchestratorService.submitTurn`
- `execute` ← `AgentOrchestratorService.submitTurn`
- `expandRulesClosure` ← `AgentOrchestratorService.submitTurn`
- `extract` ← `AgentOrchestratorService.submitTurn`
- `extractCitationsFromText` ← `AgentOrchestratorService.submitTurn`
- `filter` ← `AgentOrchestratorService.submitTurn`, `localizeOrFallback`, `pickGlossaryRuleId`
- `filterCitationsToAllowed` ← `AgentOrchestratorService.submitTurn`, `produceStructuredJudgeAnswer`, `runTier`
- `find` ← `AgentOrchestratorService.submitTurn`
- `finish` ← `AgentOrchestratorService.submitTurn`
- `formatClosurePassagesWithRefs` ← `AgentOrchestratorService.submitTurn`
- `formatResearchContext` ← `AgentOrchestratorService.submitTurn`
- `generate` ← `AgentOrchestratorService.submitTurn`, `generateOnce`, `localizeOrFallback`, `produceStructuredJudgeAnswer`
- `generateOnce` ← `produceStructuredJudgeAnswer`
- `getLoadedModelId` ← `loadedModelId`
- `glossaryLookupFound` ← `AgentOrchestratorService.submitTurn`
- `has` ← `AgentOrchestratorService.isCancelled`, `AgentOrchestratorService.submitTurn`, `pickGlossaryRuleId`
- `hashText` ← `AgentOrchestratorService.submitTurn`
- `includes` ← `AgentOrchestratorService.submitTurn`, `collectGlossaryGrounding`
- `indexStatus` ← `AgentOrchestratorService.submitTurn`
- `isAllowedToolName` ← `AgentOrchestratorService.submitTurn`
- `isArray` ← `parseArgsJson`
- `isCancelled` ← `AgentOrchestratorService.submitTurn`
- `isReady` ← `AgentOrchestratorService.submitTurn`
- `join` ← `AgentOrchestratorService.submitTurn`, `collectText`, `collectTextWithMeta`, `formatResearchContext`, `localizeOrFallback`, `produceStructuredJudgeAnswer`
- `keys` ← `pickGlossaryRuleId`
- `list` ← `AgentOrchestratorService.submitTurn`
- `loadedModelId` ← `AgentOrchestratorService.submitTurn`
- `localizeOrFallback` ← `AgentOrchestratorService.submitTurn`
- `map` ← `AgentOrchestratorService.submitTurn`, `formatResearchContext`, `localizeOrFallback`, `pickGlossaryRuleId`, `produceStructuredJudgeAnswer`
- `mergeSystemWithPassages` ← `AgentOrchestratorService.submitTurn`
- `min` ← `AgentOrchestratorService.submitTurn`
- `outOfScopeFallbackMessage` ← `AgentOrchestratorService.submitTurn`
- `parse` ← `parseArgsJson`
- `parseAmbiguityVsPlanResult` ← `AgentOrchestratorService.submitTurn`
- `parseAndValidateInterpretationPlan` ← `AgentOrchestratorService.submitTurn`
- `parseAnswerResult` ← `produceStructuredJudgeAnswer`
- `parseArgsJson` ← `AgentOrchestratorService.submitTurn`
- `passagesToSystemMessage` ← `AgentOrchestratorService.submitTurn`
- `pickGlossaryRuleId` ← `collectGlossaryGrounding`
- `previewJson` ← `formatResearchContext`
- `produceStructuredJudgeAnswer` ← `AgentOrchestratorService.submitTurn`
- `push` ← `AgentOrchestratorService.submitTurn`, `collectGenerate`, `collectGlossaryGrounding`, `collectText`, `collectTextWithMeta`
- `putTurn` ← `AgentOrchestratorService.submitTurn`
- `randomUUID` ← `AgentOrchestratorService.submitTurn`
- `rejectImpossibleCombatRoleAssumptions` ← `AgentOrchestratorService.submitTurn`
- `renderJudgeAnswerMarkdown` ← `produceStructuredJudgeAnswer`
- `resolveEntityBuckets` ← `AgentOrchestratorService.submitTurn`
- `retrieve` ← `AgentOrchestratorService.submitTurn`
- `reverse` ← `AgentOrchestratorService.submitTurn`
- `runningSpan` ← `AgentOrchestratorService.submitTurn`, `begin`
- `runResearchCall` ← `AgentOrchestratorService.submitTurn`
- `runTier` ← `produceStructuredJudgeAnswer`
- `slice` ← `AgentOrchestratorService.submitTurn`, `produceStructuredJudgeAnswer`
- `some` ← `AgentOrchestratorService.submitTurn`, `collectGlossaryGrounding`
- `startSpan` ← `AgentOrchestratorService.submitTurn`, `begin`
- `stringify` ← `AgentOrchestratorService.submitTurn`, `produceStructuredJudgeAnswer`
- `stripThinkTags` ← `AgentOrchestratorService.submitTurn`, `generateOnce`, `produceStructuredJudgeAnswer`
- `toFixed` ← `AgentOrchestratorService.submitTurn`
- `toISOString` ← `AgentOrchestratorService.submitTurn`
- `toLowerCase` ← `AgentOrchestratorService.submitTurn`, `collectGlossaryGrounding`, `pickGlossaryRuleId`
- `trim` ← `AgentOrchestratorService.submitTurn`, `collectGlossaryGrounding`, `collectText`, `collectTextWithMeta`, `localizeOrFallback`, `pickGlossaryRuleId`
- `uniqueRefs` ← `AgentOrchestratorService.submitTurn`
- `upsert` ← `AgentOrchestratorService.submitTurn`, `emit`
- `validateCitationsByTier` ← `produceStructuredJudgeAnswer`, `runTier`

## Symbols

### `AgentOrchestratorService`
- **Kind:** class
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:103`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `@Injectable()`
- **Called by:** see module reverse index / flow diagrams

### `AgentOrchestratorService.submitTurn`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:117`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `req`: `SubmitTurnRequest`
- **Returns:** `AsyncIterable<TurnEvent>`
- **Calls:** `Boolean()`, `JSON.stringify()`, `Math.min()`, `[
                'lookup_glossary',
                'get_catalog',
                'get_card_by_name',
                'get_card',
                'get_card_rulings',
                'search_cards',
              ].includes()`, `[
        buildJudgeSystemPrompt({
          language,
          tools,
          assumptions: ambiguity.assumptions,
          includeSpellbook,
          scope: turnScope,
          coverageRegime: turnCoverageRegime,
          insufficientReason: turnInsufficientReason,
          coverageCause: turnCoverageCause,
          interpretationPlan,
        }),
        researchBlock,
      ]
        .filter()`, `[
        buildJudgeSystemPrompt({
          language,
          tools,
          assumptions: ambiguity.assumptions,
          includeSpellbook,
          scope: turnScope,
          coverageRegime: turnCoverageRegime,
          insufficientReason: turnInsufficientReason,
          coverageCause: turnCoverageCause,
          interpretationPlan,
        }),
        researchBlock,
      ]
        .filter(Boolean)
        .join()`, `[...trace.spans]
          .reverse()`, `[...trace.spans]
          .reverse()
          .find()`, `[req.message, ...englishCanonicals].join()`, `allowedTools.has()`, `ambiguityFromClassify()`, `answerToolNames.add()`, `answerToolNames.has()`, `assistantMessage.trim()`, `async function* (
        this: AgentOrchestratorService,
        call: { name: string; args: Record<string, unknown> },
        phase: 'glossary' | 'cards' | 'other',
      ): AsyncGenerator<TurnEvent> {
        if (!isAllowedToolName(call.name)) {
          return;
        }
        if (this.isCancelled(req.conversationId)) {
          return;
        }
        const toolOpen = yield* begin(
          'tool_call',
          'tooling',
          `Calling ${call.name}…`,
          { stage: 'research', phase, name: call.name, args: call.args },
        );
        yield { type: 'tool_start', name: call.name, args: call.args };
        try {
          const result = await this.executor.execute(call.name, call.args);
          const ok = result.ok;
          const payload = ok
            ? result.structuredContent
            : { error: result.errorMessage };
          researchResults.push({
            name: call.name,
            args: call.args,
            ok,
            result: payload,
          });
          toolTrace.push({
            name: call.name,
            args: call.args,
            ok,
            result: payload,
          });
          if (ok) {
            collectGlossaryGrounding(call.name, payload, {
              englishCanonicals,
              ruleIds: glossaryRuleIds,
              preferredLanguage: language.code,
            });
            if (call.name === 'lookup_glossary') {
              const term =
                typeof call.args['term'] === 'string' ? call.args['term'] : '';
              if (term && glossaryLookupFound(payload)) {
                glossaryHits.add(term.trim().toLowerCase());
              }
            }
          }
          yield { type: 'tool_end', name: call.name, ok, result: payload };
          yield emit(
            endSpan(toolOpen, {
              ok,
              summary: `Research ${call.name} (${phase})`,
              detail: {
                stage: 'research',
                phase,
                name: call.name,
                args: call.args,
                result: payload,
              },
            }),
          );
        } catch (error) {
          const message =
            error instanceof Error ? error.message : 'research tool failed';
          researchResults.push({
            name: call.name,
            args: call.args,
            ok: false,
            result: { error: message },
          });
          toolTrace.push({
            name: call.name,
            args: call.args,
            ok: false,
            result: { error: message },
          });
          yield { type: 'tool_end', name: call.name, ok: false };
          yield emit(
            endSpan(toolOpen, {
              ok: false,
              summary: `Research ${call.name} failed`,
              detail: {
                stage: 'research',
                phase,
                name: call.name,
                args: call.args,
                error: message,
              },
            }),
          );
        }
      }.bind()`, `async function* (
      this: AgentOrchestratorService,
      cancelled = false,
      error?: { code: string; message: string },
    ): AsyncGenerator<TurnEvent> {
      if (answerGenOpen) {
        const open = answerGenOpen;
        answerGenOpen = null;
        yield emit(
          endSpan(open, {
            ok: false,
            summary: cancelled
              ? 'Answer stream cancelled'
              : 'Answer generation interrupted',
            phase: 'error',
            detail: {
              tokenCount: assistantMessage.length,
              stream: true,
              purpose: 'answer',
              cancelled: cancelled || Boolean(error),
            },
          }),
        );
      }

      if (error) {
        const open = yield* begin('error', 'error', error.message, {
          code: error.code,
          message: error.message,
        });
        yield emit(
          endSpan(open, {
            ok: false,
            summary: error.message,
            detail: { code: error.code, message: error.message },
          }),
        );
      } else if (assistantMessage.trim()) {
        const finalAnswerBody = stripThinkTags(assistantMessage);
        if (answerCitations.length === 0) {
          answerCitations = extractCitationsFromText(finalAnswerBody);
        }
        answerCitations = filterCitationsToAllowed(
          answerCitations,
          allowedCitationRefs,
        );
        const citationWarning =
          finishCitationWarning ??
          (answerCitations.length === 0 && turnScope === 'local'
            ? 'no_citations_extracted'
            : null);

        const existingGen = [...trace.spans]
          .reverse()
          .find(
            (s) =>
              s.name === 'llm_generate_answer' && s.status === 'completed',
          );
        const detailExtra = {
          length: finalAnswerBody.length,
          citations: answerCitations,
          cancelled,
          source: 'llm',
          regime: turnCoverageRegime,
          coverageRegime: turnCoverageRegime,
          insufficientReason: turnInsufficientReason ?? null,
          coverageCause: turnCoverageCause ?? null,
          questionKind: turnQuestionKind,
          scope: turnScope,
          citationWarning,
          purpose: 'answer',
          verdict: structuredVerdict,
          answerSource: answerSource ?? 'markdown_fallback',
          // Plain JSON answer field when structured; not ## Verdict Markdown.
          answer:
            answerSource === 'structured_json' && structuredAnswerBody
              ? structuredAnswerBody
              : finalAnswerBody || assistantMessage,
          renderedMarkdown: finalAnswerBody || assistantMessage,
          degraded: answerDegraded,
          degradedReason: answerDegradedReason,
        };
        if (existingGen) {
          yield emit({
            ...existingGen,
            summary: `Answer ${finalAnswerBody.length} chars, ${answerCitations.length} citations`,
            detail: {
              ...existingGen.detail,
              ...detailExtra,
              latencyMs: existingGen.latencyMs,
            },
          });
        } else {
          const open = yield* begin(
            'llm_generate_answer',
            'done',
            `Answer ${finalAnswerBody.length} chars, ${answerCitations.length} citations`,
            { purpose: 'answer' },
          );
          yield emit(
            endSpan(open, {
              ok: true,
              summary: `Answer ${finalAnswerBody.length} chars, ${answerCitations.length} citations`,
              detail: detailExtra,
            }),
          );
        }
      }

      const finished = trace.finish();
      try {
        await this.db.putTurn({
          conversationId: req.conversationId,
          turnId,
          createdAt: new Date().toISOString(),
          userMessage: req.message,
          assistantMessage,
          intent: intentDomain,
          toolTrace,
          passageIds,
          citations: answerCitations,
          coverageRegime: turnCoverageRegime,
          insufficientReason: turnInsufficientReason,
          coverageCause: turnCoverageCause,
          questionKind: turnQuestionKind,
          trace: finished,
        });
      } catch {
        // Persistence must not break the turn stream.
      }
      yield { type: 'trace_done', trace: finished };
      if (error) {
        yield {
          type: 'error',
          code: error.code,
          message: error.message,
        };
        return;
      }
      yield { type: 'done', turnId, cancelled };
    }.bind()`, `auditRuleCoverage()`, `begin()`, `buildAmbiguityVsPlanPrompt()`, `buildClarifyLocalizePrompt()`, `buildFallbackInterpretationPlan()`, `buildHintTokenSet()`, `buildJudgeSystemPrompt()`, `buildOutOfScopeLocalizePrompt()`, `buildPhasedInterpretationPlanFromTrail()`, `calls.map()`, `cardCalls.map()`, `cardCalls.push()`, `cardName.trim()`, `cardName.trim().toLowerCase()`, `clarifyFallbackMessage()`, `closure.expansionTrail.slice()`, `closure.ruleSet.map()`, `closureRefKeys.has()`, `collectGenerate()`, `collectGlossaryGrounding()`, `collectText()`, `crypto.randomUUID()`, `emit()`, `endSpan()`, `englishCanonicals.includes()`, `entities.researchCalls.map()`, `entities.researchCalls.some()`, `events
          .filter(
            (e): e is Extract<GenerateEvent, { type: 'token' }> =>
              e.type === 'token',
          )
          .map((e) => e.text)
          .join()`, `events
          .filter(
            (e): e is Extract<GenerateEvent, { type: 'token' }> =>
              e.type === 'token',
          )
          .map()`, `events
          .filter()`, `events.filter()`, `events.find()`, `expandRulesClosure()`, `extractCitationsFromText()`, `filterCitationsToAllowed()`, `finish()`, `formatClosurePassagesWithRefs()`, `formatResearchContext()`, `glossaryHits.add()`, `glossaryHits.has()`, `glossaryLookupFound()`, `glossaryRuleIds.slice()`, `hashText()`, `intent.confidence.toFixed()`, `inventoryDescriptors.filter()`, `inventoryDescriptors.map()`, `inventoryNames.filter()`, `inventoryNames.includes()`, `isAllowedToolName()`, `kw.trim()`, `kw.trim().toLowerCase()`, `loadedModelId()`, `localizeOrFallback()`, `mergeSystemWithPassages()`, `messages.push()`, `n.ruleRef.toLowerCase()`, `new Date().toISOString()`, `omittedPinRefs.join()`, `outOfScopeFallbackMessage()`, `p.ruleRef.toLowerCase()`, `parseAmbiguityVsPlanResult()`, `parseAndValidateInterpretationPlan()`, `parseArgsJson()`, `pass.finalRuleSet.map()`, `passageIds.push()`, `passages
                      .map((p) => p.ruleRef)
                      .filter()`, `passages
                      .map((p) => p.ruleRef)
                      .filter(Boolean)
                      .slice()`, `passages
                      .map()`, `passages
                    .map((p) => p.ruleRef)
                    .filter()`, `passages
                    .map()`, `passages
              .map((p) => p.ruleRef)
              .filter()`, `passages
              .map()`, `passages.filter()`, `passages.map()`, `passagesToSystemMessage()`, `produceStructuredJudgeAnswer()`, `rejectImpossibleCombatRoleAssumptions()`, `researchResults.push()`, `resolution.keywordsToEnsure.filter()`, `resolveEntityBuckets()`, `ruleSetNodes.map()`, `runResearchCall()`, `runningSpan()`, `startSpan()`, `stripThinkTags()`, `term.trim()`, `term.trim().toLowerCase()`, `this.cancelled.delete()`, `this.db.putTurn()`, `this.discovery.ensureRemoteTools()`, `this.entityExtract.extract()`, `this.executor.execute()`, `this.intent.classify()`, `this.isCancelled()`, `this.rag.indexStatus()`, `this.rag.retrieve()`, `this.registry
        .list()`, `this.registry
        .list()
        .filter()`, `this.registry.list()`, `this.registry.list().map()`, `this.rulesGraph.ensureLoaded()`, `this.runtime.generate()`, `this.runtime.isReady()`, `toolTrace.push()`, `tools.map()`, `tools.some()`, `toolsListed.map()`, `trace.finish()`, `trace.upsert()`, `uniqueRefs()`
- **Called by:** see module reverse index / flow diagrams

### `AgentOrchestratorService.cancelTurn`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:1864`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `conversationId`: `string`
- **Returns:** `Promise<void>`
- **Calls:** `this.cancelled.add()`
- **Called by:** see module reverse index / flow diagrams

### `AgentOrchestratorService.isCancelled`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:1868`
- **Export:** no
- **Visibility:** private
- **Parameters:**
  - `conversationId`: `string`
- **Returns:** `boolean`
- **Calls:** `this.cancelled.has()`
- **Called by:** `AgentOrchestratorService.submitTurn`

### `emit`
- **Kind:** const-fn
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:122`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `span`: `TraceSpan`
- **Returns:** `TurnEvent`
- **Calls:** `trace.upsert()`
- **Called by:** `AgentOrchestratorService.submitTurn`, `begin`

### `begin`
- **Kind:** const-fn
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:128`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `name`: `TraceSpanName`
  - `phase`: `TracePhase`
  - `summary`: `string`
  - `detail`: `Record<string, unknown>` — (optional)
- **Returns:** `Generator<TurnEvent, OpenTraceSpan>`
- **Calls:** `emit()`, `runningSpan()`, `startSpan()`
- **Called by:** `AgentOrchestratorService.submitTurn`

### `loadedModelId`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:1873`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `runtime`: `LocalAiRuntimePort`
- **Returns:** `string | null`
- **Calls:** `withId.getLoadedModelId()`
- **Called by:** `AgentOrchestratorService.submitTurn`

### `localizeOrFallback`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:1882`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `runtime`: `LocalAiRuntimePort`
  - `prompt`: `string`
  - `fallback`: `string`
- **Returns:** `Promise<string>`
- **Calls:** `collectGenerate()`, `events
      .filter(
        (e): e is Extract<GenerateEvent, { type: 'token' }> =>
          e.type === 'token',
      )
      .map((e) => e.text)
      .join('')
      .trim()`, `events
      .filter(
        (e): e is Extract<GenerateEvent, { type: 'token' }> =>
          e.type === 'token',
      )
      .map((e) => e.text)
      .join()`, `events
      .filter(
        (e): e is Extract<GenerateEvent, { type: 'token' }> =>
          e.type === 'token',
      )
      .map()`, `events
      .filter()`, `runtime.generate()`
- **Called by:** `AgentOrchestratorService.submitTurn`

### `parseArgsJson`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:1908`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `raw`: `string`
- **Returns:** `Record<string, unknown>`
- **Calls:** `Array.isArray()`, `JSON.parse()`
- **Called by:** `AgentOrchestratorService.submitTurn`

### `formatResearchContext`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:1920`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `results`: `{
    name: string;
    args: Record<string, unknown>;
    ok: boolean;
    result?: unknown;
  }[]`
- **Returns:** `string`
- **Calls:** `lines.join()`, `previewJson()`, `results.map()`
- **Called by:** `AgentOrchestratorService.submitTurn`

### `collectGlossaryGrounding`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:1942`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `toolName`: `string`
  - `payload`: `unknown`
  - `out`: `{
    englishCanonicals: string[];
    ruleIds: string[];
    preferredLanguage: string;
  }`
- **Returns:** `void`
- **Calls:** `canonical.trim()`, `canonical.trim().toLowerCase()`, `id.toLowerCase()`, `out.englishCanonicals.includes()`, `out.englishCanonicals.push()`, `out.ruleIds.push()`, `out.ruleIds.some()`, `pickGlossaryRuleId()`, `ruleId.toLowerCase()`
- **Called by:** `AgentOrchestratorService.submitTurn`

### `pickGlossaryRuleId`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:1984`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `locales`: `unknown`
  - `preferredLanguage`: `string`
  - `languageHint`: `string | null`
- **Returns:** `string | null`
- **Calls:** `Object.keys()`, `[
    preferredLanguage,
    languageHint ?? '',
    'en',
    ...Object.keys(map),
  ]
    .map((code) => code.trim().toLowerCase())
    .filter()`, `[
    preferredLanguage,
    languageHint ?? '',
    'en',
    ...Object.keys(map),
  ]
    .map()`, `code.trim()`, `code.trim().toLowerCase()`, `ruleId.trim()`, `seen.add()`, `seen.has()`
- **Called by:** `collectGlossaryGrounding`

### `glossaryLookupFound`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:2019`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `payload`: `unknown`
- **Returns:** `boolean`
- **Calls:** *(none in body)*
- **Called by:** `AgentOrchestratorService.submitTurn`

### `collectGenerate`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:2026`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `iterable`: `AsyncIterable<GenerateEvent>`
- **Returns:** `Promise<GenerateEvent[]>`
- **Calls:** `events.push()`
- **Called by:** `AgentOrchestratorService.submitTurn`, `localizeOrFallback`

### `collectText`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:2036`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `iterable`: `AsyncIterable<GenerateEvent>`
- **Returns:** `Promise<string>`
- **Calls:** `parts.join('').trim()`, `parts.join()`, `parts.push()`
- **Called by:** `AgentOrchestratorService.submitTurn`

### `collectTextWithMeta`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:2048`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `iterable`: `AsyncIterable<GenerateEvent>`
- **Returns:** `Promise<{ text: string; finishReason: string | null }>`
- **Calls:** `parts.join('').trim()`, `parts.join()`, `parts.push()`
- **Called by:** `produceStructuredJudgeAnswer`, `generateOnce`

### `produceStructuredJudgeAnswer`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:2069`
- **Export:** no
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
}`
- **Returns:** `Promise<{
  markdown: string;
  payload: JudgeAnswerPayload;
  citations: string[];
  citationWarning: string | null;
  /** Unchanged from auditor input — never rewritten for parse/cite failures. */
  coverageRegime: CoverageRegime;
  insufficientReason?: InsufficientReason;
  degraded: boolean;
  degradedReason: DegradedReason | null;
  answerSource: 'structured_json' | 'markdown_fallback';
  finishReason: string | null;
}>`
- **Calls:** `JSON.stringify()`, `[
          'Revise the judge answer as JSON with the same schema.',
          'You MUST explicitly apply and cite:',
          mustCite.join(', '),
          'State state-based actions between combat damage steps when those rules apply.',
          'verdict must be Conditional if any required check cannot be grounded.',
          '',
          'Prior JSON:',
          JSON.stringify(payload),
        ].join()`, `[
      ...input.requiredChecks.map((r) => `CR ${r}`),
      ...tier.coreRefs.map((r) => `CR ${r}`),
    ].slice()`, `answerJsonSchema()`, `collectTextWithMeta()`, `degradeAnswerForCitationWarning()`, `enforceVerdictForCoverageRegime()`, `filterCitationsToAllowed()`, `generateOnce()`, `input.requiredChecks.map()`, `input.runtime.generate()`, `mustCite.join()`, `parseAnswerResult()`, `renderJudgeAnswerMarkdown()`, `runTier()`, `stripThinkTags()`, `tier.coreRefs.map()`, `validateCitationsByTier()`
- **Called by:** `AgentOrchestratorService.submitTurn`

### `generateOnce`
- **Kind:** const-fn
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:2097`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `messages`: `ChatMessage[]`
- **Returns:** `Promise<{ raw: string; finishReason: string | null }>`
- **Calls:** `collectTextWithMeta()`, `input.runtime.generate()`, `stripThinkTags()`
- **Called by:** `produceStructuredJudgeAnswer`

### `runTier`
- **Kind:** const-fn
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:2160`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `citations`: `string[]`
- **Returns:** `unknown`
- **Calls:** `filterCitationsToAllowed()`, `validateCitationsByTier()`
- **Called by:** `produceStructuredJudgeAnswer`
