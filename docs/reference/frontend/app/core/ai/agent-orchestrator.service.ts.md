# `frontend/src/app/core/ai/agent-orchestrator.service.ts`

Generated API reference. Symbols: **18**.

## Reverse call index (same-file)

- `add` ← `AgentOrchestratorService.cancelTurn`, `AgentOrchestratorService.submitTurn`, `pickGlossaryRuleId`
- `ambiguityFromClassify` ← `AgentOrchestratorService.submitTurn`
- `applyOverlay` ← `AgentOrchestratorService.submitTurn`
- `auditRuleCoverage` ← `AgentOrchestratorService.submitTurn`
- `begin` ← `AgentOrchestratorService.submitTurn`, `runStreamingJudgeAnswer`
- `bind` ← `AgentOrchestratorService.submitTurn`
- `Boolean` ← `AgentOrchestratorService.submitTurn`
- `buildAmbiguityVsPlanPrompt` ← `AgentOrchestratorService.submitTurn`
- `buildClarifyLocalizePrompt` ← `AgentOrchestratorService.submitTurn`
- `buildDeterministicEnginePayload` ← `AgentOrchestratorService.submitTurn`, `runStreamingJudgeAnswer`
- `buildFallbackInterpretationPlan` ← `AgentOrchestratorService.submitTurn`
- `buildGameStateFromBoardExtract` ← `AgentOrchestratorService.submitTurn`
- `buildHintTokenSet` ← `AgentOrchestratorService.submitTurn`
- `buildJudgeSystemPrompt` ← `AgentOrchestratorService.submitTurn`
- `buildNarrativeFromTrail` ← `AgentOrchestratorService.submitTurn`
- `buildOutOfScopeLocalizePrompt` ← `AgentOrchestratorService.submitTurn`
- `buildPhasedInterpretationPlanFromTrail` ← `AgentOrchestratorService.submitTurn`
- `canResolveGameState` ← `AgentOrchestratorService.submitTurn`
- `clarifyFallbackMessage` ← `AgentOrchestratorService.submitTurn`
- `classify` ← `AgentOrchestratorService.submitTurn`
- `collectGenerate` ← `AgentOrchestratorService.submitTurn`, `localizeOrFallback`
- `collectGlossaryGrounding` ← `AgentOrchestratorService.submitTurn`
- `collectText` ← `AgentOrchestratorService.submitTurn`
- `compactFinalObjects` ← `AgentOrchestratorService.submitTurn`
- `decisiveHypotheses` ← `AgentOrchestratorService.submitTurn`
- `delete` ← `AgentOrchestratorService.submitTurn`
- `emit` ← `AgentOrchestratorService.submitTurn`, `begin`, `runStreamingJudgeAnswer`
- `endSpan` ← `AgentOrchestratorService.submitTurn`, `runStreamingJudgeAnswer`
- `enrichEngineExplanation` ← `AgentOrchestratorService.submitTurn`, `runStreamingJudgeAnswer`
- `ensureLoaded` ← `AgentOrchestratorService.submitTurn`
- `ensureRemoteTools` ← `AgentOrchestratorService.submitTurn`
- `execute` ← `AgentOrchestratorService.submitTurn`
- `expandRulesClosure` ← `AgentOrchestratorService.submitTurn`
- `extract` ← `AgentOrchestratorService.submitTurn`
- `extractCitationsFromText` ← `AgentOrchestratorService.submitTurn`
- `extractKeywordAbilityLexiconFromResearch` ← `AgentOrchestratorService.submitTurn`
- `extractScryfallCardsFromResearch` ← `AgentOrchestratorService.submitTurn`
- `extractThinkBlocks` ← `AgentOrchestratorService.submitTurn`
- `filter` ← `AgentOrchestratorService.submitTurn`, `localizeOrFallback`, `pickGlossaryRuleId`
- `filterCitationsToAllowed` ← `AgentOrchestratorService.submitTurn`
- `finalizeAuthoritativeCitations` ← `AgentOrchestratorService.submitTurn`
- `find` ← `AgentOrchestratorService.submitTurn`
- `finish` ← `AgentOrchestratorService.submitTurn`
- `formatClosurePassagesWithRefs` ← `AgentOrchestratorService.submitTurn`
- `formatResearchContext` ← `AgentOrchestratorService.submitTurn`
- `generate` ← `AgentOrchestratorService.submitTurn`, `localizeOrFallback`
- `getLoadedModelId` ← `loadedModelId`
- `glossaryLookupFound` ← `AgentOrchestratorService.submitTurn`
- `has` ← `AgentOrchestratorService.isCancelled`, `AgentOrchestratorService.submitTurn`, `extractScryfallCardsFromResearch`, `pickGlossaryRuleId`
- `hashText` ← `AgentOrchestratorService.submitTurn`
- `includes` ← `AgentOrchestratorService.submitTurn`, `collectGlossaryGrounding`
- `indexStatus` ← `AgentOrchestratorService.submitTurn`
- `isAllowedToolName` ← `AgentOrchestratorService.submitTurn`
- `isArray` ← `extractScryfallCardsFromResearch`, `parseArgsJson`
- `isCancelled` ← `AgentOrchestratorService.submitTurn`, `runStreamingJudgeAnswer`
- `isReady` ← `AgentOrchestratorService.submitTurn`
- `join` ← `AgentOrchestratorService.submitTurn`, `collectText`, `collectTextWithMeta`, `formatResearchContext`, `localizeOrFallback`
- `keys` ← `pickGlossaryRuleId`
- `list` ← `AgentOrchestratorService.submitTurn`
- `loadedModelId` ← `AgentOrchestratorService.submitTurn`, `runStreamingJudgeAnswer`
- `localizeOrFallback` ← `AgentOrchestratorService.submitTurn`
- `map` ← `AgentOrchestratorService.submitTurn`, `formatResearchContext`, `localizeOrFallback`, `pickGlossaryRuleId`
- `mergeGameStateIntoAmbiguity` ← `AgentOrchestratorService.submitTurn`
- `mergeSystemWithPassages` ← `AgentOrchestratorService.submitTurn`
- `min` ← `AgentOrchestratorService.submitTurn`
- `outOfScopeFallbackMessage` ← `AgentOrchestratorService.submitTurn`
- `overlayAssumptionLines` ← `AgentOrchestratorService.submitTurn`, `runStreamingJudgeAnswer`
- `parse` ← `parseArgsJson`
- `parseAmbiguityVsPlanResult` ← `AgentOrchestratorService.submitTurn`
- `parseAndValidateInterpretationPlan` ← `AgentOrchestratorService.submitTurn`
- `parseArgsJson` ← `AgentOrchestratorService.submitTurn`
- `passagesToSystemMessage` ← `AgentOrchestratorService.submitTurn`
- `pickGlossaryRuleId` ← `collectGlossaryGrounding`
- `previewJson` ← `formatResearchContext`
- `proposeCombatRolesHypothesis` ← `AgentOrchestratorService.submitTurn`
- `push` ← `AgentOrchestratorService.submitTurn`, `collectGenerate`, `collectGlossaryGrounding`, `collectText`, `collectTextWithMeta`, `extractScryfallCardsFromResearch`
- `putTurn` ← `AgentOrchestratorService.submitTurn`
- `randomUUID` ← `AgentOrchestratorService.submitTurn`
- `reconcileAssumptionsWithGroundedKeywords` ← `AgentOrchestratorService.submitTurn`
- `rejectImpossibleCombatRoleAssumptions` ← `AgentOrchestratorService.submitTurn`
- `renderChronology` ← `AgentOrchestratorService.submitTurn`
- `replace` ← `AgentOrchestratorService.submitTurn`
- `replaceJudgeCitationsMarkdown` ← `AgentOrchestratorService.submitTurn`
- `resolveEntityBuckets` ← `AgentOrchestratorService.submitTurn`
- `resolveSituational` ← `AgentOrchestratorService.submitTurn`
- `retrieve` ← `AgentOrchestratorService.submitTurn`
- `reverse` ← `AgentOrchestratorService.submitTurn`
- `runningSpan` ← `AgentOrchestratorService.submitTurn`, `begin`
- `runResearchCall` ← `AgentOrchestratorService.submitTurn`
- `runStreamingJudgeAnswer` ← `AgentOrchestratorService.submitTurn`
- `slice` ← `AgentOrchestratorService.submitTurn`
- `some` ← `AgentOrchestratorService.submitTurn`, `collectGlossaryGrounding`
- `startSpan` ← `AgentOrchestratorService.submitTurn`, `begin`
- `startsWith` ← `AgentOrchestratorService.submitTurn`
- `streamJudgeMarkdownAnswer` ← `AgentOrchestratorService.submitTurn`, `runStreamingJudgeAnswer`
- `String` ← `AgentOrchestratorService.submitTurn`
- `stringify` ← `AgentOrchestratorService.submitTurn`
- `structuralContrastKeepRefs` ← `AgentOrchestratorService.submitTurn`
- `toFixed` ← `AgentOrchestratorService.submitTurn`
- `toISOString` ← `AgentOrchestratorService.submitTurn`
- `toLowerCase` ← `AgentOrchestratorService.submitTurn`, `collectGlossaryGrounding`, `pickGlossaryRuleId`
- `trim` ← `AgentOrchestratorService.submitTurn`, `collectGlossaryGrounding`, `collectText`, `collectTextWithMeta`, `localizeOrFallback`, `pickGlossaryRuleId`, `runStreamingJudgeAnswer`
- `uniqueRefs` ← `AgentOrchestratorService.submitTurn`
- `upsert` ← `AgentOrchestratorService.submitTurn`, `emit`
- `validateResolutionTrail` ← `AgentOrchestratorService.submitTurn`

## Symbols

### `AgentOrchestratorService`
- **Kind:** class
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:128`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `@Injectable()`
- **Called by:** see module reverse index / flow diagrams

### `AgentOrchestratorService.submitTurn`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:142`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `req`: `SubmitTurnRequest`
- **Returns:** `AsyncIterable<TurnEvent>`
- **Calls:** `Boolean()`, `JSON.stringify()`, `Math.min()`, `String()`, `String(r.args['name'] ?? '')
              .replace()`, `String(r.args['name'] ?? '')
              .replace(/_/g, '-')
              .includes()`, `[
                'lookup_glossary',
                'get_catalog',
                'get_card_by_name',
                'get_card',
                'get_card_rulings',
                'search_cards',
              ].includes()`, `[
            'HYPOTHESIS OVERLAY — resolution was simulated under explicit assumptions (not asserted board facts).',
            ...overlayAssumptionLines(turnHypothesisOverlay).map(
              (line) => `- ${line}`,
            ),
            'You MUST emit verdict Conditional and state these assumptions. Canonical GameState has no affirmed combat map.',
          ].join()`, `[
          'Resolver trail (authoritative mechanical steps — cite these rule refs):',
          `outcome=${turnResolutionTrail.outcome}`,
          turnResolutionTrail.answerSummary
            ? `summary=${turnResolutionTrail.answerSummary}`
            : '',
          ...turnResolutionTrail.steps.map(
            (s) =>
              `- [${s.kind}] ${s.summary} refs=${s.ruleRefs.join(',') || '—'}`,
          ),
        ]
          .filter()`, `[
          'Resolver trail (authoritative mechanical steps — cite these rule refs):',
          `outcome=${turnResolutionTrail.outcome}`,
          turnResolutionTrail.answerSummary
            ? `summary=${turnResolutionTrail.answerSummary}`
            : '',
          ...turnResolutionTrail.steps.map(
            (s) =>
              `- [${s.kind}] ${s.summary} refs=${s.ruleRefs.join(',') || '—'}`,
          ),
        ]
          .filter(Boolean)
          .join()`, `[
        buildJudgeSystemPrompt({
          language,
          tools,
          assumptions: ambiguity.assumptions,
          includeSpellbook,
          scope: turnScope,
          coverageRegime: promptCoverageRegime,
          insufficientReason: turnInsufficientReason,
          coverageCause: turnCoverageCause,
          interpretationPlan,
          engineAnswered,
          authoritativeChronology,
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
          coverageRegime: promptCoverageRegime,
          insufficientReason: turnInsufficientReason,
          coverageCause: turnCoverageCause,
          interpretationPlan,
          engineAnswered,
          authoritativeChronology,
        }),
        researchBlock,
      ]
        .filter(Boolean)
        .join()`, `[...trace.spans]
          .reverse()`, `[...trace.spans]
          .reverse()
          .find()`, `[req.message, ...englishCanonicals].join()`, `allowedCitationRefs.add()`, `allowedTools.has()`, `ambiguityFromClassify()`, `answerToolNames.add()`, `answerToolNames.has()`, `applyOverlay()`, `assistantMessage.trim()`, `async function* (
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
        if (!doneFinalText) {
          const splitBody = extractThinkBlocks(assistantMessage).remainder;
          let finalAnswerBody = splitBody || assistantMessage;
          if (answerCitations.length === 0) {
            answerCitations = extractCitationsFromText(finalAnswerBody);
          }
          // Trail ∩ injected − omitted is citation SoT when engine answered.
          if (turnResolutionTrail?.citedRuleRefs.length) {
            for (const ref of turnResolutionTrail.citedRuleRefs) {
              allowedCitationRefs.add(ref);
              allowedCitationRefs.add(`CR ${ref}`);
            }
            if (injectedRuleRefs.length > 0) {
              answerCitations = finalizeAuthoritativeCitations({
                trailCitedRuleRefs: turnResolutionTrail.citedRuleRefs.filter(
                  (r) => r !== '500.1',
                ),
                llmCitations: answerCitations,
                injectedRuleRefs,
                omittedPinRefs: turnOmittedPinRefs,
              });
            } else {
              answerCitations = uniqueRefs([
                ...turnResolutionTrail.citedRuleRefs.map((r) =>
                  r.startsWith('CR') ? r : `CR ${r}`,
                ),
                ...answerCitations,
              ]);
              answerCitations = filterCitationsToAllowed(
                answerCitations,
                allowedCitationRefs,
              );
            }
          } else {
            answerCitations = filterCitationsToAllowed(
              answerCitations,
              allowedCitationRefs,
            );
          }
          finalAnswerBody = replaceJudgeCitationsMarkdown(
            finalAnswerBody,
            answerCitations,
          );
          assistantMessage = finalAnswerBody;
        }
        doneFinalText = assistantMessage;
        const citationWarning =
          answerKind === 'clarify'
            ? null
            : (finishCitationWarning ??
              (answerCitations.length === 0 && turnScope === 'local'
                ? 'no_citations_extracted'
                : null));

        const existingGen = [...trace.spans]
          .reverse()
          .find(
            (s) =>
              s.name === 'llm_generate_answer' && s.status === 'completed',
          );
        const detailExtra = {
          length: assistantMessage.length,
          citations: answerCitations,
          cancelled,
          source: 'llm',
          stream: true,
          explanationRegime: turnExplanationCoverage,
          explanationCoverage: turnExplanationCoverage,
          ...((turnResolutionTrail?.outcome === 'answered' &&
          turnTrailValidationOk)
            ? {}
            : {
                regime: turnCoverageRegime,
                coverageRegime: turnCoverageRegime,
              }),
          insufficientReason: turnInsufficientReason ?? null,
          coverageCause: turnCoverageCause ?? null,
          questionKind: turnQuestionKind,
          scope: turnScope,
          citationWarning,
          answerKind,
          purpose: 'answer',
          verdict: structuredVerdict,
          answerSource: answerSource ?? 'markdown_stream',
          answer: structuredAnswerBody ?? assistantMessage,
          renderedMarkdown: assistantMessage,
          degraded: answerDegraded,
          degradedReason: answerDegradedReason,
          resolutionStatus: turnResolutionTrail?.outcome ?? null,
        };
        if (existingGen) {
          yield emit({
            ...existingGen,
            summary: `Answer ${assistantMessage.length} chars, ${answerCitations.length} citations`,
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
            `Answer ${assistantMessage.length} chars, ${answerCitations.length} citations`,
            { purpose: 'answer' },
          );
          yield emit(
            endSpan(open, {
              ok: true,
              summary: `Answer ${assistantMessage.length} chars, ${answerCitations.length} citations`,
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
          coverageRegime: turnExplanationCoverage,
          insufficientReason: turnInsufficientReason,
          coverageCause: turnCoverageCause,
          questionKind: turnQuestionKind,
          trace: finished,
          processingResult: turnProcessingResult ?? undefined,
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
      yield {
        type: 'done',
        turnId,
        cancelled,
        ...(doneFinalText && applyLiveFinalText
          ? { finalText: doneFinalText }
          : {}),
      };
    }.bind()`, `auditRuleCoverage()`, `begin()`, `buildAmbiguityVsPlanPrompt()`, `buildClarifyLocalizePrompt()`, `buildDeterministicEnginePayload()`, `buildFallbackInterpretationPlan()`, `buildGameStateFromBoardExtract()`, `buildHintTokenSet()`, `buildJudgeSystemPrompt()`, `buildNarrativeFromTrail()`, `buildOutOfScopeLocalizePrompt()`, `buildPhasedInterpretationPlanFromTrail()`, `built.state.meta.unknownSlots.map()`, `calls.map()`, `canResolveGameState()`, `cardCalls.map()`, `cardCalls.push()`, `cardName.trim()`, `cardName.trim().toLowerCase()`, `clarifyFallbackMessage()`, `closure.expansionTrail.slice()`, `closure.ruleSet.map()`, `closureRefKeys.has()`, `collectGenerate()`, `collectGlossaryGrounding()`, `collectText()`, `compactFinalObjects()`, `crypto.randomUUID()`, `decisiveHypotheses()`, `emit()`, `endSpan()`, `englishCanonicals.includes()`, `enrichEngineExplanation()`, `entities.researchCalls.map()`, `entities.researchCalls.some()`, `events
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
          .filter()`, `events.filter()`, `events.find()`, `expandRulesClosure()`, `extractCitationsFromText()`, `extractKeywordAbilityLexiconFromResearch()`, `extractScryfallCardsFromResearch()`, `extractThinkBlocks()`, `filterCitationsToAllowed()`, `finalizeAuthoritativeCitations()`, `finish()`, `formatClosurePassagesWithRefs()`, `formatResearchContext()`, `gate.decisiveSlots.map()`, `glossaryHits.add()`, `glossaryHits.has()`, `glossaryLookupFound()`, `glossaryRuleIds.slice()`, `hashText()`, `intent.confidence.toFixed()`, `inventoryDescriptors.filter()`, `inventoryDescriptors.map()`, `inventoryNames.filter()`, `inventoryNames.includes()`, `isAllowedToolName()`, `kw.trim()`, `kw.trim().toLowerCase()`, `loadedModelId()`, `localizeOrFallback()`, `mergeGameStateIntoAmbiguity()`, `mergeSystemWithPassages()`, `messages.push()`, `n.ruleRef.toLowerCase()`, `new Date().toISOString()`, `omittedPinRefs.join()`, `outOfScopeFallbackMessage()`, `overlayAssumptionLines()`, `overlayAssumptionLines(turnHypothesisOverlay).map()`, `p.ruleRef.toLowerCase()`, `parseAmbiguityVsPlanResult()`, `parseAndValidateInterpretationPlan()`, `parseArgsJson()`, `pass.finalRuleSet.map()`, `passageIds.push()`, `passages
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
              .map()`, `passages.filter()`, `passages.map()`, `passagesToSystemMessage()`, `produced.payload.answer.trim()`, `proposeCombatRolesHypothesis()`, `r.startsWith()`, `reconcileAssumptionsWithGroundedKeywords()`, `rejectImpossibleCombatRoleAssumptions()`, `renderChronology()`, `replaceJudgeCitationsMarkdown()`, `researchResults.push()`, `researchResults.some()`, `resolution.keywordsToEnsure.filter()`, `resolveEntityBuckets()`, `resolveSituational()`, `ruleSetNodes.map()`, `runResearchCall()`, `runStreamingJudgeAnswer()`, `runningSpan()`, `s.ruleRefs.join()`, `self.isCancelled()`, `startSpan()`, `streamJudgeMarkdownAnswer()`, `structuralContrastKeepRefs()`, `term.trim()`, `term.trim().toLowerCase()`, `this.cancelled.delete()`, `this.db.putTurn()`, `this.discovery.ensureRemoteTools()`, `this.entityExtract.extract()`, `this.executor.execute()`, `this.intent.classify()`, `this.isCancelled()`, `this.rag.indexStatus()`, `this.rag.retrieve()`, `this.registry
        .list()`, `this.registry
        .list()
        .filter()`, `this.registry.list()`, `this.registry.list().map()`, `this.rulesGraph.ensureLoaded()`, `this.runtime.generate()`, `this.runtime.isReady()`, `toolTrace.push()`, `tools.map()`, `tools.some()`, `toolsListed.map()`, `trace.finish()`, `trace.upsert()`, `trailCheck.reasons.join()`, `turnGameState.meta.unknownSlots.map()`, `turnGameState?.meta.unknownSlots.map()`, `turnRequiredChecks.filter()`, `turnResolutionTrail.citedRuleRefs.filter()`, `turnResolutionTrail.citedRuleRefs.map()`, `turnResolutionTrail.steps.map()`, `uniqueRefs()`, `validateResolutionTrail()`
- **Called by:** see module reverse index / flow diagrams

### `AgentOrchestratorService.cancelTurn`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:2831`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `conversationId`: `string`
- **Returns:** `Promise<void>`
- **Calls:** `this.cancelled.add()`
- **Called by:** see module reverse index / flow diagrams

### `AgentOrchestratorService.isCancelled`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:2835`
- **Export:** no
- **Visibility:** private
- **Parameters:**
  - `conversationId`: `string`
- **Returns:** `boolean`
- **Calls:** `this.cancelled.has()`
- **Called by:** `AgentOrchestratorService.submitTurn`, `runStreamingJudgeAnswer`

### `emit`
- **Kind:** const-fn
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:147`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `span`: `TraceSpan`
- **Returns:** `TurnEvent`
- **Calls:** `trace.upsert()`
- **Called by:** `AgentOrchestratorService.submitTurn`, `begin`, `runStreamingJudgeAnswer`

### `begin`
- **Kind:** const-fn
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:153`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `name`: `TraceSpanName`
  - `phase`: `TracePhase`
  - `summary`: `string`
  - `detail`: `Record<string, unknown>` — (optional)
- **Returns:** `Generator<TurnEvent, OpenTraceSpan>`
- **Calls:** `emit()`, `runningSpan()`, `startSpan()`
- **Called by:** `AgentOrchestratorService.submitTurn`, `runStreamingJudgeAnswer`

### `runStreamingJudgeAnswer`
- **Kind:** const-fn
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:2208`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `AsyncGenerator<
        TurnEvent,
        | { status: 'ok' }
        | { status: 'cancelled' }
        | { status: 'budget_failed' }
        | { status: 'failed'; message: string }
      >`
- **Calls:** `begin()`, `buildDeterministicEnginePayload()`, `emit()`, `endSpan()`, `enrichEngineExplanation()`, `loadedModelId()`, `overlayAssumptionLines()`, `produced.payload.answer.trim()`, `self.isCancelled()`, `streamJudgeMarkdownAnswer()`
- **Called by:** `AgentOrchestratorService.submitTurn`

### `loadedModelId`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:2840`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `runtime`: `LocalAiRuntimePort`
- **Returns:** `string | null`
- **Calls:** `withId.getLoadedModelId()`
- **Called by:** `AgentOrchestratorService.submitTurn`, `runStreamingJudgeAnswer`

### `localizeOrFallback`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:2849`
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
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:2875`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `raw`: `string`
- **Returns:** `Record<string, unknown>`
- **Calls:** `Array.isArray()`, `JSON.parse()`
- **Called by:** `AgentOrchestratorService.submitTurn`

### `formatResearchContext`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:2887`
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

### `extractScryfallCardsFromResearch`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:2909`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `results`: `{
    name: string;
    ok: boolean;
    result?: unknown;
  }[]`
- **Returns:** `ScryfallCardLike[]`
- **Calls:** `Array.isArray()`, `cardTools.has()`, `out.push()`
- **Called by:** `AgentOrchestratorService.submitTurn`

### `collectGlossaryGrounding`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:2954`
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
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:2996`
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
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:3031`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `payload`: `unknown`
- **Returns:** `boolean`
- **Calls:** *(none in body)*
- **Called by:** `AgentOrchestratorService.submitTurn`

### `collectGenerate`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:3038`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `iterable`: `AsyncIterable<GenerateEvent>`
- **Returns:** `Promise<GenerateEvent[]>`
- **Calls:** `events.push()`
- **Called by:** `AgentOrchestratorService.submitTurn`, `localizeOrFallback`

### `collectText`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:3048`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `iterable`: `AsyncIterable<GenerateEvent>`
- **Returns:** `Promise<string>`
- **Calls:** `parts.join('').trim()`, `parts.join()`, `parts.push()`
- **Called by:** `AgentOrchestratorService.submitTurn`

### `collectTextWithMeta`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/agent-orchestrator.service.ts:3060`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `iterable`: `AsyncIterable<GenerateEvent>`
- **Returns:** `Promise<{ text: string; finishReason: string | null }>`
- **Calls:** `parts.join('').trim()`, `parts.join()`, `parts.push()`
- **Called by:** see module reverse index / flow diagrams
