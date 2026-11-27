# `frontend/src/app/core/ai/agent-orchestrator.service.ts`

Generated API reference. Symbols: **16**.

## Reverse call index (same-file)

- `add` ← `AgentOrchestratorService.cancelTurn`, `AgentOrchestratorService.submitTurn`, `pickGlossaryRuleId`
- `ambiguityFromClassify` ← `AgentOrchestratorService.submitTurn`
- `auditRuleCoverage` ← `AgentOrchestratorService.submitTurn`
- `begin` ← `AgentOrchestratorService.submitTurn`
- `bind` ← `AgentOrchestratorService.submitTurn`
- `Boolean` ← `AgentOrchestratorService.submitTurn`
- `buildCitationsExtractPrompt` ← `extractCitationsViaLlm`
- `buildClarifyLocalizePrompt` ← `AgentOrchestratorService.submitTurn`
- `buildFallbackInterpretationPlan` ← `AgentOrchestratorService.submitTurn`
- `buildInterpretationPlanPrompt` ← `AgentOrchestratorService.submitTurn`
- `buildJudgeSystemPrompt` ← `AgentOrchestratorService.submitTurn`
- `buildOutOfScopeLocalizePrompt` ← `AgentOrchestratorService.submitTurn`
- `citationsJsonSchema` ← `extractCitationsViaLlm`
- `clarifyFallbackMessage` ← `AgentOrchestratorService.submitTurn`
- `classify` ← `AgentOrchestratorService.submitTurn`
- `collectGenerate` ← `AgentOrchestratorService.submitTurn`, `extractCitationsViaLlm`, `localizeOrFallback`
- `collectGlossaryGrounding` ← `AgentOrchestratorService.submitTurn`
- `collectText` ← `AgentOrchestratorService.submitTurn`
- `delete` ← `AgentOrchestratorService.submitTurn`
- `emit` ← `AgentOrchestratorService.submitTurn`, `begin`
- `endSpan` ← `AgentOrchestratorService.submitTurn`
- `ensureLoaded` ← `AgentOrchestratorService.submitTurn`
- `ensureRemoteTools` ← `AgentOrchestratorService.submitTurn`
- `execute` ← `AgentOrchestratorService.submitTurn`
- `expandRulesClosure` ← `AgentOrchestratorService.submitTurn`
- `extract` ← `AgentOrchestratorService.submitTurn`
- `extractCitationsFromText` ← `AgentOrchestratorService.submitTurn`
- `extractCitationsViaLlm` ← `AgentOrchestratorService.submitTurn`
- `filter` ← `AgentOrchestratorService.submitTurn`, `extractCitationsViaLlm`, `localizeOrFallback`, `pickGlossaryRuleId`
- `filterCitationsToAllowed` ← `AgentOrchestratorService.submitTurn`
- `find` ← `AgentOrchestratorService.submitTurn`
- `finish` ← `AgentOrchestratorService.submitTurn`
- `formatClosurePassagesWithRefs` ← `AgentOrchestratorService.submitTurn`
- `formatResearchContext` ← `AgentOrchestratorService.submitTurn`
- `generate` ← `AgentOrchestratorService.submitTurn`, `extractCitationsViaLlm`, `localizeOrFallback`
- `getLoadedModelId` ← `loadedModelId`
- `glossaryLookupFound` ← `AgentOrchestratorService.submitTurn`
- `has` ← `AgentOrchestratorService.isCancelled`, `AgentOrchestratorService.submitTurn`, `pickGlossaryRuleId`
- `hashText` ← `AgentOrchestratorService.submitTurn`
- `includes` ← `AgentOrchestratorService.submitTurn`, `collectGlossaryGrounding`
- `indexStatus` ← `AgentOrchestratorService.submitTurn`
- `isAllowedToolName` ← `AgentOrchestratorService.submitTurn`
- `isArray` ← `parseArgsJson`
- `isCancelled` ← `AgentOrchestratorService.submitTurn`
- `isReady` ← `AgentOrchestratorService.submitTurn`, `extractCitationsViaLlm`
- `join` ← `AgentOrchestratorService.submitTurn`, `collectText`, `extractCitationsViaLlm`, `formatResearchContext`, `localizeOrFallback`
- `keys` ← `pickGlossaryRuleId`
- `list` ← `AgentOrchestratorService.submitTurn`
- `loadedModelId` ← `AgentOrchestratorService.submitTurn`
- `localizeOrFallback` ← `AgentOrchestratorService.submitTurn`
- `map` ← `AgentOrchestratorService.submitTurn`, `extractCitationsViaLlm`, `formatResearchContext`, `localizeOrFallback`, `pickGlossaryRuleId`
- `mergeSystemWithPassages` ← `AgentOrchestratorService.submitTurn`
- `min` ← `AgentOrchestratorService.submitTurn`
- `outOfScopeFallbackMessage` ← `AgentOrchestratorService.submitTurn`
- `parse` ← `parseArgsJson`
- `parseAndValidateInterpretationPlan` ← `AgentOrchestratorService.submitTurn`
- `parseArgsJson` ← `AgentOrchestratorService.submitTurn`
- `parseCitationsResult` ← `extractCitationsViaLlm`
- `passagesToSystemMessage` ← `AgentOrchestratorService.submitTurn`
- `pickGlossaryRuleId` ← `collectGlossaryGrounding`
- `previewJson` ← `formatResearchContext`
- `push` ← `AgentOrchestratorService.submitTurn`, `collectGenerate`, `collectGlossaryGrounding`, `collectText`
- `putTurn` ← `AgentOrchestratorService.submitTurn`
- `randomUUID` ← `AgentOrchestratorService.submitTurn`
- `resolveEntityBuckets` ← `AgentOrchestratorService.submitTurn`
- `retrieve` ← `AgentOrchestratorService.submitTurn`
- `reverse` ← `AgentOrchestratorService.submitTurn`
- `runningSpan` ← `AgentOrchestratorService.submitTurn`, `begin`
- `runResearchCall` ← `AgentOrchestratorService.submitTurn`
- `slice` ← `AgentOrchestratorService.submitTurn`
- `some` ← `AgentOrchestratorService.submitTurn`, `collectGlossaryGrounding`
- `startSpan` ← `AgentOrchestratorService.submitTurn`, `begin`
- `stringify` ← `AgentOrchestratorService.submitTurn`
- `stripThinkTags` ← `AgentOrchestratorService.submitTurn`
- `toFixed` ← `AgentOrchestratorService.submitTurn`
- `toISOString` ← `AgentOrchestratorService.submitTurn`
- `toLowerCase` ← `AgentOrchestratorService.submitTurn`, `collectGlossaryGrounding`, `pickGlossaryRuleId`
- `trim` ← `AgentOrchestratorService.submitTurn`, `collectGlossaryGrounding`, `collectText`, `extractCitationsViaLlm`, `localizeOrFallback`, `pickGlossaryRuleId`
- `uniqueRefs` ← `AgentOrchestratorService.submitTurn`
- `upsert` ← `AgentOrchestratorService.submitTurn`, `emit`
- `validateCitationsByTier` ← `AgentOrchestratorService.submitTurn`

## Symbols

### `AgentOrchestratorService`
- **Kind:** class
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:85`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `@Injectable()`
- **Called by:** see module reverse index / flow diagrams

### `AgentOrchestratorService.submitTurn`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:99`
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
          regime: turnRegime,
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
          regime: turnRegime,
          interpretationPlan,
        }),
        researchBlock,
      ]
        .filter(Boolean)
        .join()`, `[...trace.spans]
          .reverse()`, `[...trace.spans]
          .reverse()
          .find()`, `[req.message, ...englishCanonicals].join()`, `allowedTools.has()`, `ambiguityFromClassify()`, `answerBody.trim()`, `answerToolNames.add()`, `answerToolNames.has()`, `assistantMessage.trim()`, `async function* (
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
        // Cite from answer body only; keep raw message so UI/split can show Thinking.
        const answerBody = stripThinkTags(assistantMessage);
        if (answerCitations.length === 0) {
          answerCitations = extractCitationsFromText(answerBody);
        }
        if (answerCitations.length === 0 && answerBody.trim()) {
          answerCitations = await extractCitationsViaLlm(
            this.runtime,
            answerBody,
          );
        }
        answerCitations = filterCitationsToAllowed(
          answerCitations,
          allowedCitationRefs,
        );
        let citationWarning: string | null =
          answerCitations.length === 0 && turnRegime === 'local'
            ? 'no_citations_extracted'
            : null;
        if (turnRuleSetNodes.length > 0) {
          const tiered = validateCitationsByTier({
            citations: answerCitations,
            seeds: turnSeeds,
            ruleSet: turnRuleSetNodes,
            reachByRef: turnReachByRef,
            hints: {
              queryText: req.message,
              englishCanonicals: turnEnglishCanonicals,
              preferredRuleRefs: turnSeeds,
            },
          });
          answerCitations = tiered.citations;
          if (tiered.citationWarning === 'no_core_citations' && answerBody.trim()) {
            const retry = await extractCitationsViaLlm(
              this.runtime,
              `${answerBody}\n\nPrefer citing these core rule ids: ${tiered.coreRefs.join(', ')}`,
            );
            const retried = validateCitationsByTier({
              citations: filterCitationsToAllowed(retry, allowedCitationRefs),
              seeds: turnSeeds,
              ruleSet: turnRuleSetNodes,
              reachByRef: turnReachByRef,
              hints: {
                queryText: req.message,
                englishCanonicals: turnEnglishCanonicals,
                preferredRuleRefs: turnSeeds,
              },
            });
            answerCitations = retried.citations;
            citationWarning = retried.citationWarning;
          } else if (tiered.citationWarning) {
            citationWarning = tiered.citationWarning;
          } else if (tiered.rejected.length > 0 && !citationWarning) {
            citationWarning = null;
          }
        }

        const existingGen = [...trace.spans]
          .reverse()
          .find(
            (s) =>
              s.name === 'llm_generate_answer' && s.status === 'completed',
          );
        if (existingGen) {
          yield emit({
            ...existingGen,
            summary: `Answer ${answerBody.length} chars, ${answerCitations.length} citations`,
            detail: {
              ...existingGen.detail,
              length: answerBody.length,
              citations: answerCitations,
              answer: answerBody || assistantMessage,
              cancelled,
              source: 'llm',
              regime: turnRegime,
              citationWarning,
              purpose: 'answer',
              latencyMs: existingGen.latencyMs,
            },
          });
        } else {
          const open = yield* begin(
            'llm_generate_answer',
            'done',
            `Answer ${answerBody.length} chars, ${answerCitations.length} citations`,
            { purpose: 'answer' },
          );
          yield emit(
            endSpan(open, {
              ok: true,
              summary: `Answer ${answerBody.length} chars, ${answerCitations.length} citations`,
              detail: {
                length: answerBody.length,
                citations: answerCitations,
                answer: answerBody || assistantMessage,
                cancelled,
                source: 'llm',
                regime: turnRegime,
                citationWarning,
                purpose: 'answer',
              },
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
    }.bind()`, `auditRuleCoverage()`, `begin()`, `buildClarifyLocalizePrompt()`, `buildFallbackInterpretationPlan()`, `buildInterpretationPlanPrompt()`, `buildJudgeSystemPrompt()`, `buildOutOfScopeLocalizePrompt()`, `calls.map()`, `cardCalls.map()`, `cardCalls.push()`, `cardName.trim()`, `cardName.trim().toLowerCase()`, `clarifyFallbackMessage()`, `closure.expansionTrail.slice()`, `closure.ruleSet.map()`, `collectGenerate()`, `collectGlossaryGrounding()`, `collectText()`, `crypto.randomUUID()`, `emit()`, `endSpan()`, `englishCanonicals.includes()`, `entities.researchCalls.map()`, `entities.researchCalls.some()`, `events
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
          .filter()`, `events.filter()`, `events.find()`, `expandRulesClosure()`, `extractCitationsFromText()`, `extractCitationsViaLlm()`, `filterCitationsToAllowed()`, `finish()`, `formatClosurePassagesWithRefs()`, `formatResearchContext()`, `glossaryHits.add()`, `glossaryHits.has()`, `glossaryLookupFound()`, `glossaryRuleIds.slice()`, `hashText()`, `intent.confidence.toFixed()`, `inventoryDescriptors.filter()`, `inventoryDescriptors.map()`, `inventoryNames.filter()`, `inventoryNames.includes()`, `isAllowedToolName()`, `kw.trim()`, `kw.trim().toLowerCase()`, `loadedModelId()`, `localizeOrFallback()`, `mergeSystemWithPassages()`, `messages.push()`, `new Date().toISOString()`, `outOfScopeFallbackMessage()`, `parseAndValidateInterpretationPlan()`, `parseArgsJson()`, `passageIds.push()`, `passages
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
                  .map()`, `passages
              .map((p) => p.ruleRef)
              .filter()`, `passages
              .map()`, `passages.map()`, `passagesToSystemMessage()`, `researchResults.push()`, `resolution.keywordsToEnsure.filter()`, `resolveEntityBuckets()`, `ruleSetNodes.map()`, `runResearchCall()`, `runningSpan()`, `startSpan()`, `stripThinkTags()`, `term.trim()`, `term.trim().toLowerCase()`, `this.cancelled.delete()`, `this.db.putTurn()`, `this.discovery.ensureRemoteTools()`, `this.entityExtract.extract()`, `this.executor.execute()`, `this.intent.classify()`, `this.isCancelled()`, `this.rag.indexStatus()`, `this.rag.retrieve()`, `this.registry
        .list()`, `this.registry
        .list()
        .filter()`, `this.registry.list()`, `this.registry.list().map()`, `this.rulesGraph.ensureLoaded()`, `this.runtime.generate()`, `this.runtime.isReady()`, `tiered.coreRefs.join()`, `toolTrace.push()`, `tools.map()`, `tools.some()`, `toolsListed.map()`, `trace.finish()`, `trace.upsert()`, `uniqueRefs()`, `validateCitationsByTier()`
- **Called by:** see module reverse index / flow diagrams

### `AgentOrchestratorService.cancelTurn`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:1624`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `conversationId`: `string`
- **Returns:** `Promise<void>`
- **Calls:** `this.cancelled.add()`
- **Called by:** see module reverse index / flow diagrams

### `AgentOrchestratorService.isCancelled`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:1628`
- **Export:** no
- **Visibility:** private
- **Parameters:**
  - `conversationId`: `string`
- **Returns:** `boolean`
- **Calls:** `this.cancelled.has()`
- **Called by:** `AgentOrchestratorService.submitTurn`

### `emit`
- **Kind:** const-fn
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:104`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `span`: `TraceSpan`
- **Returns:** `TurnEvent`
- **Calls:** `trace.upsert()`
- **Called by:** `AgentOrchestratorService.submitTurn`, `begin`

### `begin`
- **Kind:** const-fn
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:110`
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
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:1633`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `runtime`: `LocalAiRuntimePort`
- **Returns:** `string | null`
- **Calls:** `withId.getLoadedModelId()`
- **Called by:** `AgentOrchestratorService.submitTurn`

### `localizeOrFallback`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:1642`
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

### `extractCitationsViaLlm`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:1668`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `runtime`: `LocalAiRuntimePort`
  - `answer`: `string`
- **Returns:** `Promise<string[]>`
- **Calls:** `answer.trim()`, `buildCitationsExtractPrompt()`, `citationsJsonSchema()`, `collectGenerate()`, `events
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
      .filter()`, `parseCitationsResult()`, `runtime.generate()`, `runtime.isReady()`
- **Called by:** `AgentOrchestratorService.submitTurn`

### `parseArgsJson`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:1710`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `raw`: `string`
- **Returns:** `Record<string, unknown>`
- **Calls:** `Array.isArray()`, `JSON.parse()`
- **Called by:** `AgentOrchestratorService.submitTurn`

### `formatResearchContext`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:1722`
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
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:1744`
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
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:1786`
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
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:1821`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `payload`: `unknown`
- **Returns:** `boolean`
- **Calls:** *(none in body)*
- **Called by:** `AgentOrchestratorService.submitTurn`

### `collectGenerate`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:1828`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `iterable`: `AsyncIterable<GenerateEvent>`
- **Returns:** `Promise<GenerateEvent[]>`
- **Calls:** `events.push()`
- **Called by:** `AgentOrchestratorService.submitTurn`, `localizeOrFallback`, `extractCitationsViaLlm`

### `collectText`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:1838`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `iterable`: `AsyncIterable<GenerateEvent>`
- **Returns:** `Promise<string>`
- **Calls:** `parts.join('').trim()`, `parts.join()`, `parts.push()`
- **Called by:** `AgentOrchestratorService.submitTurn`
