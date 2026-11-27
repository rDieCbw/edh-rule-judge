# `frontend/src/app/core/ai/agent-orchestrator.service.ts`

Generated API reference. Symbols: **14**.

## Reverse call index (same-file)

- `add` ← `AgentOrchestratorService.cancelTurn`, `AgentOrchestratorService.submitTurn`, `emit`, `pickGlossaryRuleId`
- `ambiguityFromClassify` ← `AgentOrchestratorService.submitTurn`
- `bind` ← `AgentOrchestratorService.submitTurn`
- `Boolean` ← `AgentOrchestratorService.submitTurn`
- `buildCitationsExtractPrompt` ← `extractCitationsViaLlm`
- `buildClarifyLocalizePrompt` ← `AgentOrchestratorService.submitTurn`
- `buildJudgeSystemPrompt` ← `AgentOrchestratorService.submitTurn`
- `buildOutOfScopeLocalizePrompt` ← `AgentOrchestratorService.submitTurn`
- `citationsJsonSchema` ← `extractCitationsViaLlm`
- `clarifyFallbackMessage` ← `AgentOrchestratorService.submitTurn`
- `classify` ← `AgentOrchestratorService.submitTurn`
- `collectGenerate` ← `AgentOrchestratorService.submitTurn`, `extractCitationsViaLlm`, `localizeOrFallback`
- `collectGlossaryGrounding` ← `AgentOrchestratorService.submitTurn`
- `delete` ← `AgentOrchestratorService.submitTurn`
- `emit` ← `AgentOrchestratorService.submitTurn`
- `endSpan` ← `AgentOrchestratorService.submitTurn`
- `ensureRemoteTools` ← `AgentOrchestratorService.submitTurn`
- `execute` ← `AgentOrchestratorService.submitTurn`
- `extract` ← `AgentOrchestratorService.submitTurn`
- `extractCitationsViaLlm` ← `AgentOrchestratorService.submitTurn`
- `filter` ← `AgentOrchestratorService.submitTurn`, `extractCitationsViaLlm`, `localizeOrFallback`, `pickGlossaryRuleId`
- `finish` ← `AgentOrchestratorService.submitTurn`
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
- `join` ← `AgentOrchestratorService.submitTurn`, `extractCitationsViaLlm`, `formatResearchContext`, `localizeOrFallback`
- `keys` ← `pickGlossaryRuleId`
- `list` ← `AgentOrchestratorService.submitTurn`
- `loadedModelId` ← `AgentOrchestratorService.submitTurn`
- `localizeOrFallback` ← `AgentOrchestratorService.submitTurn`
- `map` ← `AgentOrchestratorService.submitTurn`, `extractCitationsViaLlm`, `formatResearchContext`, `localizeOrFallback`, `pickGlossaryRuleId`
- `mergeSystemWithPassages` ← `AgentOrchestratorService.submitTurn`
- `min` ← `AgentOrchestratorService.submitTurn`
- `now` ← `AgentOrchestratorService.submitTurn`
- `outOfScopeFallbackMessage` ← `AgentOrchestratorService.submitTurn`
- `parse` ← `parseArgsJson`
- `parseArgsJson` ← `AgentOrchestratorService.submitTurn`
- `parseCitationsResult` ← `extractCitationsViaLlm`
- `passagesToSystemMessage` ← `AgentOrchestratorService.submitTurn`
- `pickGlossaryRuleId` ← `collectGlossaryGrounding`
- `previewJson` ← `AgentOrchestratorService.submitTurn`, `formatResearchContext`
- `push` ← `AgentOrchestratorService.submitTurn`, `collectGenerate`, `collectGlossaryGrounding`
- `putTurn` ← `AgentOrchestratorService.submitTurn`
- `randomUUID` ← `AgentOrchestratorService.submitTurn`
- `retrieve` ← `AgentOrchestratorService.submitTurn`
- `round` ← `AgentOrchestratorService.submitTurn`
- `runResearchCall` ← `AgentOrchestratorService.submitTurn`
- `some` ← `AgentOrchestratorService.submitTurn`, `collectGlossaryGrounding`
- `startSpan` ← `AgentOrchestratorService.submitTurn`
- `stringify` ← `AgentOrchestratorService.submitTurn`
- `toFixed` ← `AgentOrchestratorService.submitTurn`
- `toISOString` ← `AgentOrchestratorService.submitTurn`
- `toLowerCase` ← `AgentOrchestratorService.submitTurn`, `collectGlossaryGrounding`, `pickGlossaryRuleId`
- `trim` ← `AgentOrchestratorService.submitTurn`, `collectGlossaryGrounding`, `extractCitationsViaLlm`, `localizeOrFallback`, `pickGlossaryRuleId`
- `truncateText` ← `AgentOrchestratorService.submitTurn`

## Symbols

### `AgentOrchestratorService`
- **Kind:** class
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:52`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `@Injectable()`
- **Called by:** see module reverse index / flow diagrams

### `AgentOrchestratorService.submitTurn`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:65`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `req`: `SubmitTurnRequest`
- **Returns:** `AsyncIterable<TurnEvent>`
- **Calls:** `Boolean()`, `JSON.stringify()`, `Math.min()`, `Math.round()`, `[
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
        }),
        researchBlock,
      ]
        .filter()`, `[
        buildJudgeSystemPrompt({
          language,
          tools,
          assumptions: ambiguity.assumptions,
          includeSpellbook,
        }),
        researchBlock,
      ]
        .filter(Boolean)
        .join()`, `[req.message, ...englishCanonicals].join()`, `allowedTools.has()`, `ambiguityFromClassify()`, `answerToolNames.add()`, `answerToolNames.has()`, `assistantMessage.trim()`, `async function* (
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
        const toolOpen = startSpan('tool_call', 'tooling');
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
                resultPreview: previewJson(payload, 800),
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
      if (error) {
        const open = startSpan('error', 'error');
        yield emit(
          endSpan(open, {
            ok: false,
            summary: error.message,
            detail: { code: error.code, message: error.message },
          }),
        );
      } else if (assistantMessage.trim()) {
        if (answerCitations.length === 0) {
          answerCitations = await extractCitationsViaLlm(
            this.runtime,
            assistantMessage,
          );
        }
        const open = startSpan('answer', 'done');
        yield emit(
          endSpan(open, {
            ok: true,
            summary: `Answer ${assistantMessage.length} chars, ${answerCitations.length} citations`,
            detail: {
              length: assistantMessage.length,
              citations: answerCitations,
              preview: truncateText(assistantMessage),
              cancelled,
              source: 'llm',
            },
          }),
        );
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
    }.bind()`, `buildClarifyLocalizePrompt()`, `buildJudgeSystemPrompt()`, `buildOutOfScopeLocalizePrompt()`, `cardCalls.map()`, `cardCalls.push()`, `cardName.trim()`, `cardName.trim().toLowerCase()`, `clarifyFallbackMessage()`, `collectGenerate()`, `collectGlossaryGrounding()`, `crypto.randomUUID()`, `emit()`, `endSpan()`, `entities.researchCalls.map()`, `entities.researchCalls.some()`, `events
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
          .filter()`, `events.filter()`, `extractCitationsViaLlm()`, `finish()`, `formatResearchContext()`, `glossaryHits.add()`, `glossaryHits.has()`, `glossaryLookupFound()`, `hashText()`, `intent.confidence.toFixed()`, `inventoryDescriptors.filter()`, `inventoryDescriptors.map()`, `inventoryNames.filter()`, `inventoryNames.includes()`, `isAllowedToolName()`, `loadedModelId()`, `localizeOrFallback()`, `mergeSystemWithPassages()`, `messages.push()`, `new Date().toISOString()`, `outOfScopeFallbackMessage()`, `parseArgsJson()`, `passageIds.push()`, `passages.map()`, `passagesToSystemMessage()`, `performance.now()`, `previewJson()`, `researchResults.push()`, `runResearchCall()`, `startSpan()`, `term.trim()`, `term.trim().toLowerCase()`, `this.cancelled.delete()`, `this.db.putTurn()`, `this.discovery.ensureRemoteTools()`, `this.entityExtract.extract()`, `this.executor.execute()`, `this.intent.classify()`, `this.isCancelled()`, `this.rag.indexStatus()`, `this.rag.retrieve()`, `this.registry
        .list()`, `this.registry
        .list()
        .filter()`, `this.registry.list()`, `this.registry.list().map()`, `this.runtime.generate()`, `this.runtime.isReady()`, `tokenText.trim()`, `toolTrace.push()`, `tools.map()`, `tools.some()`, `toolsListed.map()`, `trace.add()`, `trace.finish()`, `truncateText()`
- **Called by:** see module reverse index / flow diagrams

### `AgentOrchestratorService.cancelTurn`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:952`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `conversationId`: `string`
- **Returns:** `Promise<void>`
- **Calls:** `this.cancelled.add()`
- **Called by:** see module reverse index / flow diagrams

### `AgentOrchestratorService.isCancelled`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:956`
- **Export:** no
- **Visibility:** private
- **Parameters:**
  - `conversationId`: `string`
- **Returns:** `boolean`
- **Calls:** `this.cancelled.has()`
- **Called by:** `AgentOrchestratorService.submitTurn`

### `emit`
- **Kind:** const-fn
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:70`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `span`: `TraceSpan`
- **Returns:** `TurnEvent`
- **Calls:** `trace.add()`
- **Called by:** `AgentOrchestratorService.submitTurn`

### `loadedModelId`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:961`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `runtime`: `LocalAiRuntimePort`
- **Returns:** `string | null`
- **Calls:** `withId.getLoadedModelId()`
- **Called by:** `AgentOrchestratorService.submitTurn`

### `localizeOrFallback`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:970`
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
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:996`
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
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:1038`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `raw`: `string`
- **Returns:** `Record<string, unknown>`
- **Calls:** `Array.isArray()`, `JSON.parse()`
- **Called by:** `AgentOrchestratorService.submitTurn`

### `formatResearchContext`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:1050`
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
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:1072`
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
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:1114`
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
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:1149`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `payload`: `unknown`
- **Returns:** `boolean`
- **Calls:** *(none in body)*
- **Called by:** `AgentOrchestratorService.submitTurn`

### `collectGenerate`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:1156`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `iterable`: `AsyncIterable<GenerateEvent>`
- **Returns:** `Promise<GenerateEvent[]>`
- **Calls:** `events.push()`
- **Called by:** `AgentOrchestratorService.submitTurn`, `localizeOrFallback`, `extractCitationsViaLlm`
