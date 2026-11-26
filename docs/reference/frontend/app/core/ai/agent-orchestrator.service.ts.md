# `frontend/src/app/core/ai/agent-orchestrator.service.ts`

Generated API reference. Symbols: **10**.

## Reverse call index (same-file)

- `add` ← `AgentOrchestratorService.cancelTurn`, `AgentOrchestratorService.submitTurn`, `emit`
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
- `delete` ← `AgentOrchestratorService.submitTurn`
- `emit` ← `AgentOrchestratorService.submitTurn`
- `endSpan` ← `AgentOrchestratorService.submitTurn`
- `ensureRemoteTools` ← `AgentOrchestratorService.submitTurn`
- `execute` ← `AgentOrchestratorService.submitTurn`
- `extractCitationsViaLlm` ← `AgentOrchestratorService.submitTurn`
- `filter` ← `AgentOrchestratorService.submitTurn`, `extractCitationsViaLlm`, `localizeOrFallback`
- `finish` ← `AgentOrchestratorService.submitTurn`
- `generate` ← `AgentOrchestratorService.submitTurn`, `extractCitationsViaLlm`, `localizeOrFallback`
- `getLoadedModelId` ← `loadedModelId`
- `has` ← `AgentOrchestratorService.isCancelled`, `AgentOrchestratorService.submitTurn`
- `hashText` ← `AgentOrchestratorService.submitTurn`
- `indexStatus` ← `AgentOrchestratorService.submitTurn`
- `intersectToolAllowlist` ← `AgentOrchestratorService.submitTurn`
- `isAllowedToolName` ← `AgentOrchestratorService.submitTurn`
- `isArray` ← `parseArgsJson`
- `isCancelled` ← `AgentOrchestratorService.submitTurn`
- `isReady` ← `AgentOrchestratorService.submitTurn`, `extractCitationsViaLlm`
- `join` ← `AgentOrchestratorService.submitTurn`, `extractCitationsViaLlm`, `localizeOrFallback`
- `list` ← `AgentOrchestratorService.submitTurn`
- `loadedModelId` ← `AgentOrchestratorService.submitTurn`
- `localizeOrFallback` ← `AgentOrchestratorService.submitTurn`
- `map` ← `AgentOrchestratorService.submitTurn`, `extractCitationsViaLlm`, `localizeOrFallback`
- `mergeSystemWithPassages` ← `AgentOrchestratorService.submitTurn`
- `min` ← `AgentOrchestratorService.submitTurn`
- `now` ← `AgentOrchestratorService.submitTurn`
- `outOfScopeFallbackMessage` ← `AgentOrchestratorService.submitTurn`
- `parse` ← `parseArgsJson`
- `parseArgsJson` ← `AgentOrchestratorService.submitTurn`
- `parseCitationsResult` ← `extractCitationsViaLlm`
- `passagesToSystemMessage` ← `AgentOrchestratorService.submitTurn`
- `previewJson` ← `AgentOrchestratorService.submitTurn`
- `push` ← `AgentOrchestratorService.submitTurn`, `collectGenerate`
- `putTurn` ← `AgentOrchestratorService.submitTurn`
- `randomUUID` ← `AgentOrchestratorService.submitTurn`
- `retrieve` ← `AgentOrchestratorService.submitTurn`
- `round` ← `AgentOrchestratorService.submitTurn`
- `startSpan` ← `AgentOrchestratorService.submitTurn`
- `stringify` ← `AgentOrchestratorService.submitTurn`
- `toFixed` ← `AgentOrchestratorService.submitTurn`
- `toISOString` ← `AgentOrchestratorService.submitTurn`
- `trim` ← `AgentOrchestratorService.submitTurn`, `extractCitationsViaLlm`, `localizeOrFallback`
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
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:64`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `req`: `SubmitTurnRequest`
- **Returns:** `AsyncIterable<TurnEvent>`
- **Calls:** `Boolean()`, `JSON.stringify()`, `Math.min()`, `Math.round()`, `allowlist.has()`, `ambiguityFromClassify()`, `assistantMessage.trim()`, `async function* (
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
    }.bind()`, `buildClarifyLocalizePrompt()`, `buildJudgeSystemPrompt()`, `buildOutOfScopeLocalizePrompt()`, `clarifyFallbackMessage()`, `collectGenerate()`, `crypto.randomUUID()`, `emit()`, `endSpan()`, `events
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
          .filter()`, `events.filter()`, `extractCitationsViaLlm()`, `finish()`, `hashText()`, `intent.confidence.toFixed()`, `intersectToolAllowlist(
        intent.toolAllowlist,
        inventoryTools,
      ).filter()`, `intersectToolAllowlist()`, `isAllowedToolName()`, `loadedModelId()`, `localizeOrFallback()`, `mergeSystemWithPassages()`, `messages.push()`, `new Date().toISOString()`, `outOfScopeFallbackMessage()`, `parseArgsJson()`, `passageIds.push()`, `passages.map()`, `passagesToSystemMessage()`, `performance.now()`, `previewJson()`, `startSpan()`, `this.cancelled.delete()`, `this.db.putTurn()`, `this.discovery.ensureRemoteTools()`, `this.executor.execute()`, `this.intent.classify()`, `this.isCancelled()`, `this.rag.indexStatus()`, `this.rag.retrieve()`, `this.registry
        .list()`, `this.registry
        .list()
        .filter()`, `this.registry.list()`, `this.registry.list().map()`, `this.runtime.generate()`, `this.runtime.isReady()`, `tokenText.trim()`, `toolTrace.push()`, `tools.map()`, `toolsListed.map()`, `trace.add()`, `trace.finish()`, `truncateText()`
- **Called by:** see module reverse index / flow diagrams

### `AgentOrchestratorService.cancelTurn`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:740`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `conversationId`: `string`
- **Returns:** `Promise<void>`
- **Calls:** `this.cancelled.add()`
- **Called by:** see module reverse index / flow diagrams

### `AgentOrchestratorService.isCancelled`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:744`
- **Export:** no
- **Visibility:** private
- **Parameters:**
  - `conversationId`: `string`
- **Returns:** `boolean`
- **Calls:** `this.cancelled.has()`
- **Called by:** `AgentOrchestratorService.submitTurn`

### `emit`
- **Kind:** const-fn
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:69`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `span`: `TraceSpan`
- **Returns:** `TurnEvent`
- **Calls:** `trace.add()`
- **Called by:** `AgentOrchestratorService.submitTurn`

### `loadedModelId`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:749`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `runtime`: `LocalAiRuntimePort`
- **Returns:** `string | null`
- **Calls:** `withId.getLoadedModelId()`
- **Called by:** `AgentOrchestratorService.submitTurn`

### `localizeOrFallback`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:758`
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
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:784`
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
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:826`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `raw`: `string`
- **Returns:** `Record<string, unknown>`
- **Calls:** `Array.isArray()`, `JSON.parse()`
- **Called by:** `AgentOrchestratorService.submitTurn`

### `collectGenerate`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:838`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `iterable`: `AsyncIterable<GenerateEvent>`
- **Returns:** `Promise<GenerateEvent[]>`
- **Calls:** `events.push()`
- **Called by:** `AgentOrchestratorService.submitTurn`, `localizeOrFallback`, `extractCitationsViaLlm`
