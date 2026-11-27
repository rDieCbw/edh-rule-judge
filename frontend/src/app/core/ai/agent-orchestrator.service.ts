import { Injectable, inject } from '@angular/core';

import type { ChatMessage, Domain } from '../../shared';
import {
  ambiguityFromClassify,
  buildCitationsExtractPrompt,
  buildClarifyLocalizePrompt,
  buildJudgeSystemPrompt,
  buildOutOfScopeLocalizePrompt,
  citationsJsonSchema,
  clarifyFallbackMessage,
  outOfScopeFallbackMessage,
  parseCitationsResult,
} from '../judge';
import {
  isAllowedToolName,
  ToolDiscoveryService,
  ToolExecutorService,
  TOOL_REGISTRY,
} from '../mcp';
import {
  LOCAL_RAG_ENGINE,
  mergeSystemWithPassages,
  passagesToSystemMessage,
} from '../rag';
import { COMPREHENSIVE_RULES_CORPUS_ID, INDEXED_DB } from '../storage';
import type {
  AgentOrchestratorPort,
  GenerateEvent,
  LocalAiRuntimePort,
  SubmitTurnRequest,
  TurnEvent,
} from './contracts';
import { EntityExtractService } from './entity-extract.service';
import { INTENT_ROUTER, LOCAL_AI_RUNTIME } from './tokens';
import {
  endSpan,
  hashText,
  previewJson,
  startSpan,
  truncateText,
  TurnTraceBuilder,
  type TraceSpan,
} from './turn-trace';

const DEFAULT_MAX_TOOL_ROUNDS = 3;
const HARD_MAX_TOOL_ROUNDS = 5;
const HARD_MAX_TOOL_CALLS = 8;
const RAG_TOP_K = 6;
const CITATIONS_MAX_TOKENS = 256;

@Injectable()
export class AgentOrchestratorService implements AgentOrchestratorPort {
  private readonly intent = inject(INTENT_ROUTER);
  private readonly entityExtract = inject(EntityExtractService);
  private readonly runtime = inject(LOCAL_AI_RUNTIME);
  private readonly discovery = inject(ToolDiscoveryService);
  private readonly registry = inject(TOOL_REGISTRY);
  private readonly executor = inject(ToolExecutorService);
  private readonly rag = inject(LOCAL_RAG_ENGINE);
  private readonly db = inject(INDEXED_DB);

  private readonly cancelled = new Set<string>();

  async *submitTurn(req: SubmitTurnRequest): AsyncIterable<TurnEvent> {
    const turnId = crypto.randomUUID();
    this.cancelled.delete(req.conversationId);

    const trace = new TurnTraceBuilder(turnId, req.conversationId);
    const emit = (span: TraceSpan): TurnEvent => {
      trace.add(span);
      return { type: 'trace', span };
    };

    let assistantMessage = '';
    let answerCitations: string[] = [];
    let intentDomain: Domain = 'judge';
    const toolTrace: {
      name: string;
      args: Record<string, unknown>;
      ok: boolean;
      result?: unknown;
    }[] = [];
    const passageIds: string[] = [];

    const finish = async function* (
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
    }.bind(this);

    try {
      {
        const open = startSpan('input', 'classifying');
        yield emit(
          endSpan(open, {
            ok: true,
            summary: 'User message received',
            detail: {
              turnId,
              conversationId: req.conversationId,
              message: truncateText(req.message, 500),
              messageLength: req.message.length,
            },
          }),
        );
      }

      if (!this.runtime.isReady()) {
        yield* finish(false, {
          code: 'runtime_not_ready',
          message:
            'Local models are not ready yet. Wait for setup to finish, then try again.',
        });
        return;
      }

      yield { type: 'status', phase: 'classifying' };
      if (this.isCancelled(req.conversationId)) {
        yield* finish(true);
        return;
      }

      try {
        const open = startSpan('mcp_sync', 'tooling');
        await this.discovery.ensureRemoteTools();
        const toolsListed = this.registry.list();
        yield emit(
          endSpan(open, {
            ok: true,
            summary: `MCP tools synced (${toolsListed.length})`,
            detail: {
              force: false,
              toolCount: toolsListed.length,
              toolNames: toolsListed.map((t) => t.name),
            },
          }),
        );
      } catch (error) {
        const open = startSpan('mcp_sync', 'error');
        const message =
          error instanceof Error
            ? error.message
            : 'Failed to discover MCP tools.';
        yield emit(
          endSpan(open, {
            ok: false,
            summary: 'MCP discovery failed',
            detail: { error: message },
          }),
        );
        yield* finish(false, {
          code: 'mcp_discovery_failed',
          message,
        });
        return;
      }

      const inventoryTools = this.registry.list().map((t) => t.name);
      const availableCorpora = [COMPREHENSIVE_RULES_CORPUS_ID];

      const intent = await this.intent.classify({
        message: req.message,
        availableTools: inventoryTools,
        availableCorpora,
      });
      intentDomain = intent.domain;
      const language = intent.language;
      const ambiguity = ambiguityFromClassify({
        needsClarify: intent.needsClarify,
        questions: intent.questions,
        assumptions: intent.assumptions,
      });

      {
        const open = startSpan('language', 'classifying');
        yield emit(
          endSpan(open, {
            ok: true,
            summary: `Language ${language.code} (${language.displayName})`,
            detail: {
              code: language.code,
              displayName: language.displayName,
              confidence: language.confidence,
              source: 'llm',
              usedFallback: Boolean(intent.usedFallback),
            },
          }),
        );
      }

      {
        const open = startSpan('ambiguity', 'classifying');
        yield emit(
          endSpan(open, {
            ok: true,
            summary: ambiguity.needsClarify
              ? 'Needs clarification'
              : 'Ambiguity check passed',
            detail: {
              needsClarify: ambiguity.needsClarify,
              assumptions: ambiguity.assumptions,
              questions: ambiguity.questions,
              source: 'llm',
            },
          }),
        );
      }

      {
        const open = startSpan('intent', 'classifying');
        yield emit(
          endSpan(open, {
            ok: true,
            summary: `Intent ${intent.domain} (${intent.confidence.toFixed(2)})`,
            detail: {
              domain: intent.domain,
              confidence: intent.confidence,
              corpusId: intent.corpusId,
              source: 'llm',
              usedFallback: Boolean(intent.usedFallback),
              rawJsonPreview: intent.rawJsonPreview ?? null,
            },
          }),
        );
      }

      if (ambiguity.needsClarify) {
        const questions =
          ambiguity.questions.length > 0
            ? ambiguity.questions
            : ['Can you name the cards and describe the board state?'];
        yield { type: 'status', phase: 'generating' };
        const text = await localizeOrFallback(
          this.runtime,
          buildClarifyLocalizePrompt(language, questions),
          clarifyFallbackMessage(language, questions),
        );
        assistantMessage = text;
        yield { type: 'token', text };
        yield* finish();
        return;
      }

      if (intent.domain === 'out_of_scope') {
        yield { type: 'status', phase: 'generating' };
        const text = await localizeOrFallback(
          this.runtime,
          buildOutOfScopeLocalizePrompt(language),
          outOfScopeFallbackMessage(language),
        );
        assistantMessage = text;
        yield { type: 'token', text };
        yield* finish();
        return;
      }

      const inventoryDescriptors = this.registry
        .list()
        .filter((tool) => isAllowedToolName(tool.name));
      const inventoryNames = inventoryDescriptors.map((tool) => tool.name);

      // Pre-RAG entity extract → selective research tools (2A: orchestrator executes).
      yield { type: 'status', phase: 'tooling' };
      const extractOpen = startSpan('entity_extract', 'classifying');
      const entities = await this.entityExtract.extract({
        message: req.message,
        languageCode: language.code,
        availableTools: inventoryNames,
      });
      if (entities.needsClarify && entities.questions.length > 0) {
        yield emit(
          endSpan(extractOpen, {
            ok: true,
            summary: 'Entity extract needs clarification',
            detail: {
              cardNames: entities.cardNames,
              keywordPhrases: entities.keywordPhrases,
              abilityPhrases: entities.abilityPhrases,
              needsClarify: true,
              questions: entities.questions,
              researchCalls: entities.researchCalls,
            },
          }),
        );
        yield { type: 'status', phase: 'generating' };
        const text = await localizeOrFallback(
          this.runtime,
          buildClarifyLocalizePrompt(language, entities.questions),
          clarifyFallbackMessage(language, entities.questions),
        );
        assistantMessage = text;
        yield { type: 'token', text };
        yield* finish();
        return;
      }
      yield emit(
        endSpan(extractOpen, {
          ok: true,
          summary: `Extracted ${entities.keywordPhrases.length} keywords, ${entities.cardNames.length} cards, ${entities.researchCalls.length} research calls`,
          detail: {
            cardNames: entities.cardNames,
            keywordPhrases: entities.keywordPhrases,
            abilityPhrases: entities.abilityPhrases,
            needsClarify: entities.needsClarify,
            researchCalls: entities.researchCalls,
            availableResearchTools: inventoryNames.filter((name) =>
              [
                'lookup_glossary',
                'get_catalog',
                'get_card_by_name',
                'get_card',
                'get_card_rulings',
                'search_cards',
              ].includes(name),
            ),
            rawJsonPreview:
              'rawJsonPreview' in entities
                ? (entities as { rawJsonPreview?: string }).rawJsonPreview ??
                  null
                : null,
          },
        }),
      );

      const researchResults: {
        name: string;
        args: Record<string, unknown>;
        ok: boolean;
        result?: unknown;
      }[] = [];
      const englishCanonicals: string[] = [];
      const glossaryRuleIds: string[] = [];
      const glossaryHits = new Set<string>();

      const runResearchCall = async function* (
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
      }.bind(this);

      // Phase 1: glossary + non-card research calls (plan is already glossary-first).
      for (const call of entities.researchCalls) {
        const phase =
          call.name === 'lookup_glossary'
            ? 'glossary'
            : ('other' as const);
        yield* runResearchCall(call, phase);
        if (this.isCancelled(req.conversationId)) {
          yield* finish(true);
          return;
        }
      }

      // Phase 2: card lookup only for cardNames that missed glossary (any language).
      const cardCalls: { name: string; args: Record<string, unknown> }[] = [];
      if (inventoryNames.includes('get_card_by_name')) {
        for (const cardName of entities.cardNames) {
          const key = cardName.trim().toLowerCase();
          if (!key || glossaryHits.has(key)) {
            continue;
          }
          cardCalls.push({
            name: 'get_card_by_name',
            args: { fuzzy: cardName },
          });
        }
      }
      for (const call of cardCalls) {
        yield* runResearchCall(call, 'cards');
        if (this.isCancelled(req.conversationId)) {
          yield* finish(true);
          return;
        }
      }

      const answerToolNames = new Set<string>([
        'search_local_rules',
        'get_rule_by_id',
        ...entities.researchCalls.map((c) => c.name),
        ...cardCalls.map((c) => c.name),
      ]);
      for (const name of [
        'search_combos',
        'get_combo',
        'find_combos_for_cards',
      ]) {
        if (entities.researchCalls.some((c) => c.name === name)) {
          answerToolNames.add(name);
        }
      }
      const tools = inventoryDescriptors.filter((tool) =>
        answerToolNames.has(tool.name),
      );
      const allowedTools = new Set(tools.map((tool) => tool.name));
      const includeSpellbook = tools.some(
        (tool) =>
          tool.name === 'search_combos' ||
          tool.name === 'get_combo' ||
          tool.name === 'find_combos_for_cards',
      );

      const researchBlock = formatResearchContext(researchResults);
      // WebLLM requires a single leading system message (SystemMessageOrderError).
      let systemContent = [
        buildJudgeSystemPrompt({
          language,
          tools,
          assumptions: ambiguity.assumptions,
          includeSpellbook,
        }),
        researchBlock,
      ]
        .filter(Boolean)
        .join('\n\n');

      const ragQuery = [req.message, ...englishCanonicals].join('\n');

      if (intent.corpusId === COMPREHENSIVE_RULES_CORPUS_ID) {
        yield { type: 'status', phase: 'retrieving' };
        try {
          const statusOpen = startSpan('rag_status', 'retrieving');
          const status = await this.rag.indexStatus(
            COMPREHENSIVE_RULES_CORPUS_ID,
          );
          yield emit(
            endSpan(statusOpen, {
              ok: status.ready,
              summary: status.ready
                ? `RAG ready (${status.chunkCount ?? 0} chunks)`
                : 'RAG not ready',
              detail: {
                ready: status.ready,
                version: status.version,
                modelId: status.modelId ?? null,
                chunkCount: status.chunkCount ?? 0,
              },
            }),
          );

          const retrieveOpen = startSpan('rag_retrieve', 'retrieving');
          if (status.ready) {
            const passages = await this.rag.retrieve({
              corpusId: COMPREHENSIVE_RULES_CORPUS_ID,
              text: ragQuery,
              topK: RAG_TOP_K,
              ruleIds: glossaryRuleIds,
            });
            for (const p of passages) {
              passageIds.push(p.id);
            }
            systemContent = mergeSystemWithPassages(
              systemContent,
              passagesToSystemMessage(passages).content,
            );
            yield emit(
              endSpan(retrieveOpen, {
                ok: true,
                summary: `Retrieved ${passages.length} passages`,
                detail: {
                  query: truncateText(ragQuery, 300),
                  topK: RAG_TOP_K,
                  englishCanonicals,
                  ruleIds: glossaryRuleIds,
                  passages: passages.map((p) => ({
                    id: p.id,
                    ruleRef: p.ruleRef ?? null,
                    score: p.score,
                    textPreview: truncateText(p.text),
                  })),
                },
              }),
            );
          } else {
            systemContent = mergeSystemWithPassages(
              systemContent,
              passagesToSystemMessage([]).content,
            );
            yield emit(
              endSpan(retrieveOpen, {
                ok: false,
                summary: 'Skipped retrieve — index not ready',
                detail: {
                  query: truncateText(ragQuery, 300),
                  topK: RAG_TOP_K,
                  englishCanonicals,
                  ruleIds: glossaryRuleIds,
                },
              }),
            );
          }
        } catch (error) {
          systemContent = mergeSystemWithPassages(
            systemContent,
            passagesToSystemMessage([]).content,
          );
          const open = startSpan('rag_retrieve', 'retrieving');
          yield emit(
            endSpan(open, {
              ok: false,
              summary: 'RAG retrieve failed',
              detail: {
                error:
                  error instanceof Error ? error.message : 'retrieve failed',
              },
            }),
          );
        }
      }

      const messages: ChatMessage[] = [
        {
          role: 'system',
          content: systemContent,
        },
      ];

      {
        const open = startSpan('system_prompt', 'tooling');
        yield emit(
          endSpan(open, {
            ok: true,
            summary: `System prompt ${systemContent.length} chars`,
            detail: {
              charLength: systemContent.length,
              hash: hashText(systemContent),
              preview: truncateText(systemContent, 600),
              toolNames: tools.map((t) => t.name),
              systemCount: 1,
            },
          }),
        );
      }

      messages.push({ role: 'user', content: req.message });

      yield { type: 'status', phase: 'tooling' };

      const maxRounds = Math.min(
        req.options?.maxToolRounds ?? DEFAULT_MAX_TOOL_ROUNDS,
        HARD_MAX_TOOL_ROUNDS,
      );
      let toolCalls = 0;

      for (let round = 0; round < maxRounds; round += 1) {
        if (this.isCancelled(req.conversationId)) {
          yield* finish(true);
          return;
        }

        const llmOpen = startSpan('llm_generate', 'tooling');
        const started = performance.now();
        const events = await collectGenerate(
          this.runtime.generate({
            messages,
            tools,
            stream: false,
          }),
        );

        const calls = events.filter(
          (e): e is Extract<GenerateEvent, { type: 'tool_call' }> =>
            e.type === 'tool_call',
        );
        const tokenText = events
          .filter(
            (e): e is Extract<GenerateEvent, { type: 'token' }> =>
              e.type === 'token',
          )
          .map((e) => e.text)
          .join('');

        yield emit(
          endSpan(llmOpen, {
            ok: true,
            summary:
              calls.length > 0
                ? `LLM round ${round + 1}: ${calls.length} tool call(s)`
                : `LLM round ${round + 1}: text response`,
            detail: {
              round: round + 1,
              modelId: loadedModelId(this.runtime),
              stream: false,
              toolsPassed: tools.map((t) => t.name),
              latencyMs: Math.round(performance.now() - started),
              tokenCount: tokenText.length,
              toolCallCount: calls.length,
            },
          }),
        );

        if (calls.length === 0) {
          yield { type: 'status', phase: 'generating' };
          if (tokenText.trim()) {
            assistantMessage += tokenText;
            yield { type: 'token', text: tokenText };
          } else {
            const streamOpen = startSpan('llm_generate', 'generating');
            const streamStart = performance.now();
            let streamed = 0;
            for await (const event of this.runtime.generate({
              messages,
              stream: true,
            })) {
              if (this.isCancelled(req.conversationId)) {
                yield emit(
                  endSpan(streamOpen, {
                    ok: false,
                    summary: 'LLM stream cancelled',
                    detail: {
                      latencyMs: Math.round(performance.now() - streamStart),
                      tokenCount: streamed,
                    },
                  }),
                );
                yield* finish(true);
                return;
              }
              if (event.type === 'token') {
                streamed += event.text.length;
                assistantMessage += event.text;
                yield { type: 'token', text: event.text };
              }
            }
            yield emit(
              endSpan(streamOpen, {
                ok: true,
                summary: 'LLM stream finished',
                detail: {
                  modelId: loadedModelId(this.runtime),
                  stream: true,
                  latencyMs: Math.round(performance.now() - streamStart),
                  tokenCount: streamed,
                  toolCallCount: 0,
                },
              }),
            );
          }
          yield* finish();
          return;
        }

        for (const call of calls) {
          if (toolCalls >= HARD_MAX_TOOL_CALLS) {
            yield* finish(false, {
              code: 'tool_call_limit',
              message: `Exceeded max tool calls (${HARD_MAX_TOOL_CALLS}) for this turn.`,
            });
            return;
          }
          toolCalls += 1;

          if (!allowedTools.has(call.name) || !isAllowedToolName(call.name)) {
            yield* finish(false, {
              code: 'tool_not_allowed',
              message: `Tool "${call.name}" is not allowed for this turn.`,
            });
            return;
          }

          let args: Record<string, unknown>;
          try {
            args = parseArgsJson(call.argsJson);
          } catch {
            const toolOpen = startSpan('tool_call', 'tooling');
            yield { type: 'tool_start', name: call.name, args: {} };
            yield { type: 'tool_end', name: call.name, ok: false };
            toolTrace.push({ name: call.name, args: {}, ok: false });
            yield emit(
              endSpan(toolOpen, {
                ok: false,
                summary: `Tool ${call.name} invalid args`,
                detail: {
                  name: call.name,
                  args: {},
                  error: 'Invalid JSON arguments from model.',
                },
              }),
            );
            messages.push({
              role: 'tool',
              content: JSON.stringify({
                error: 'Invalid JSON arguments from model.',
              }),
              toolCallId: call.id,
            });
            continue;
          }

          const toolOpen = startSpan('tool_call', 'tooling');
          yield { type: 'tool_start', name: call.name, args };
          const toolStart = performance.now();
          const result = await this.executor.execute(call.name, args);
          const structured = result.ok ? result.structuredContent : undefined;
          yield {
            type: 'tool_end',
            name: call.name,
            ok: result.ok,
            result: structured,
          };
          toolTrace.push({
            name: call.name,
            args,
            ok: result.ok,
            result: structured,
          });
          yield emit(
            endSpan(toolOpen, {
              ok: result.ok,
              summary: result.ok
                ? `Tool ${call.name} ok`
                : `Tool ${call.name} failed`,
              detail: {
                name: call.name,
                args,
                ok: result.ok,
                latencyMs: Math.round(performance.now() - toolStart),
                resultPreview: previewJson(
                  result.ok
                    ? result.structuredContent
                    : { error: result.errorMessage },
                ),
                error: result.ok ? null : result.errorMessage,
              },
            }),
          );

          messages.push({
            role: 'assistant',
            content: `Calling ${call.name}`,
          });
          messages.push({
            role: 'tool',
            content: JSON.stringify(
              result.ok
                ? result.structuredContent
                : { error: result.errorMessage },
            ),
            toolCallId: call.id,
            name: call.name,
          });
        }
      }

      yield { type: 'status', phase: 'generating' };
      {
        const streamOpen = startSpan('llm_generate', 'generating');
        const streamStart = performance.now();
        let streamed = 0;
        for await (const event of this.runtime.generate({
          messages,
          stream: true,
        })) {
          if (this.isCancelled(req.conversationId)) {
            yield emit(
              endSpan(streamOpen, {
                ok: false,
                summary: 'Final LLM stream cancelled',
                detail: {
                  latencyMs: Math.round(performance.now() - streamStart),
                  tokenCount: streamed,
                },
              }),
            );
            yield* finish(true);
            return;
          }
          if (event.type === 'token') {
            streamed += event.text.length;
            assistantMessage += event.text;
            yield { type: 'token', text: event.text };
          }
        }
        yield emit(
          endSpan(streamOpen, {
            ok: true,
            summary: 'Final LLM stream finished',
            detail: {
              modelId: loadedModelId(this.runtime),
              stream: true,
              latencyMs: Math.round(performance.now() - streamStart),
              tokenCount: streamed,
              toolCallCount: 0,
            },
          }),
        );
      }
      yield* finish();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : typeof error === 'string'
            ? error
            : error &&
                typeof error === 'object' &&
                typeof (error as { message?: unknown }).message === 'string'
              ? (error as { message: string }).message
              : 'Orchestrator failed.';
      yield* finish(false, {
        code: 'orchestrator_error',
        message,
      });
    }
  }

  async cancelTurn(conversationId: string): Promise<void> {
    this.cancelled.add(conversationId);
  }

  private isCancelled(conversationId: string): boolean {
    return this.cancelled.has(conversationId);
  }
}

function loadedModelId(runtime: LocalAiRuntimePort): string | null {
  const withId = runtime as LocalAiRuntimePort & {
    getLoadedModelId?: () => string | null;
  };
  return typeof withId.getLoadedModelId === 'function'
    ? withId.getLoadedModelId()
    : null;
}

async function localizeOrFallback(
  runtime: LocalAiRuntimePort,
  prompt: string,
  fallback: string,
): Promise<string> {
  try {
    const events = await collectGenerate(
      runtime.generate({
        messages: [{ role: 'user', content: prompt }],
        stream: false,
      }),
    );
    const text = events
      .filter(
        (e): e is Extract<GenerateEvent, { type: 'token' }> =>
          e.type === 'token',
      )
      .map((e) => e.text)
      .join('')
      .trim();
    return text || fallback;
  } catch {
    return fallback;
  }
}

async function extractCitationsViaLlm(
  runtime: LocalAiRuntimePort,
  answer: string,
): Promise<string[]> {
  if (!answer.trim() || !runtime.isReady()) {
    return [];
  }
  try {
    const events = await collectGenerate(
      runtime.generate({
        messages: [
          {
            role: 'user',
            content: buildCitationsExtractPrompt(answer),
          },
        ],
        stream: false,
        temperature: 0,
        maxTokens: CITATIONS_MAX_TOKENS,
        responseFormat: {
          type: 'json_object',
          schema: citationsJsonSchema(),
        },
      }),
    );
    const text = events
      .filter(
        (e): e is Extract<GenerateEvent, { type: 'token' }> =>
          e.type === 'token',
      )
      .map((e) => e.text)
      .join('')
      .trim();
    if (!text) {
      return [];
    }
    return parseCitationsResult(text);
  } catch {
    return [];
  }
}

function parseArgsJson(raw: string): Record<string, unknown> {
  const parsed: unknown = JSON.parse(raw || '{}');
  if (
    parsed === null ||
    typeof parsed !== 'object' ||
    Array.isArray(parsed)
  ) {
    throw new Error('Tool arguments must be a JSON object.');
  }
  return parsed as Record<string, unknown>;
}

function formatResearchContext(
  results: {
    name: string;
    args: Record<string, unknown>;
    ok: boolean;
    result?: unknown;
  }[],
): string {
  if (results.length === 0) {
    return '';
  }
  const lines = [
    'Research context (from tools — trust these over guesses):',
    ...results.map((r) => {
      const body = previewJson(r.result, 1200);
      return `- ${r.name} ${r.ok ? 'ok' : 'failed'} args=${previewJson(r.args, 200)} → ${body}`;
    }),
  ];
  return lines.join('\n');
}

/** Pull englishCanonical + locales.rule_id from glossary hits for RAG grounding. */
function collectGlossaryGrounding(
  toolName: string,
  payload: unknown,
  out: {
    englishCanonicals: string[];
    ruleIds: string[];
    preferredLanguage: string;
  },
): void {
  if (toolName !== 'lookup_glossary' || !payload || typeof payload !== 'object') {
    return;
  }
  const record = payload as Record<string, unknown>;
  if (record['found'] !== true) {
    return;
  }
  const entry = record['entry'];
  if (!entry || typeof entry !== 'object') {
    return;
  }
  const entryRec = entry as Record<string, unknown>;
  const canonical = entryRec['englishCanonical'];
  if (typeof canonical === 'string' && canonical.trim()) {
    const value = canonical.trim().toLowerCase();
    if (!out.englishCanonicals.includes(value)) {
      out.englishCanonicals.push(value);
    }
  }

  const ruleId = pickGlossaryRuleId(
    entryRec['locales'],
    out.preferredLanguage,
    typeof record['languageHint'] === 'string' ? record['languageHint'] : null,
  );
  if (ruleId) {
    const key = ruleId.toLowerCase();
    if (!out.ruleIds.some((id) => id.toLowerCase() === key)) {
      out.ruleIds.push(ruleId);
    }
  }
}

function pickGlossaryRuleId(
  locales: unknown,
  preferredLanguage: string,
  languageHint: string | null,
): string | null {
  if (!locales || typeof locales !== 'object') {
    return null;
  }
  const map = locales as Record<string, unknown>;
  const order = [
    preferredLanguage,
    languageHint ?? '',
    'en',
    ...Object.keys(map),
  ]
    .map((code) => code.trim().toLowerCase())
    .filter(Boolean);
  const seen = new Set<string>();
  for (const code of order) {
    if (seen.has(code)) {
      continue;
    }
    seen.add(code);
    const locale = map[code];
    if (!locale || typeof locale !== 'object') {
      continue;
    }
    const ruleId = (locale as Record<string, unknown>)['rule_id'];
    if (typeof ruleId === 'string' && ruleId.trim()) {
      return ruleId.trim();
    }
  }
  return null;
}

function glossaryLookupFound(payload: unknown): boolean {
  if (!payload || typeof payload !== 'object') {
    return false;
  }
  return (payload as Record<string, unknown>)['found'] === true;
}

async function collectGenerate(
  iterable: AsyncIterable<GenerateEvent>,
): Promise<GenerateEvent[]> {
  const events: GenerateEvent[] = [];
  for await (const event of iterable) {
    events.push(event);
  }
  return events;
}
