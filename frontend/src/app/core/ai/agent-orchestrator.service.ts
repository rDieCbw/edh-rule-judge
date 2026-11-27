import { Injectable, inject } from '@angular/core';

import type { ChatMessage, Domain } from '../../shared';
import {
  ambiguityFromClassify,
  buildCitationsExtractPrompt,
  buildClarifyLocalizePrompt,
  buildInterpretationPlanPrompt,
  buildJudgeSystemPrompt,
  buildOutOfScopeLocalizePrompt,
  citationsJsonSchema,
  clarifyFallbackMessage,
  outOfScopeFallbackMessage,
  parseCitationsResult,
  type InterpretationPlan,
} from '../judge';
import { parseAndValidateInterpretationPlan } from '../judge/interpretation-plan';
import {
  isAllowedToolName,
  ToolDiscoveryService,
  ToolExecutorService,
  TOOL_REGISTRY,
} from '../mcp';
import {
  auditRuleCoverage,
  buildFallbackInterpretationPlan,
  DEFAULT_GRAPH_EXPAND_BUDGET,
  expandRulesClosure,
  formatClosurePassagesWithRefs,
  LOCAL_RAG_ENGINE,
  mergeSystemWithPassages,
  passagesToSystemMessage,
  resolveEntityBuckets,
  RulesGraphService,
  uniqueRefs,
  type GraphExpandResult,
  type RagPassage,
  type RuleReachKind,
  type RulesGraphNode,
} from '../rag';
import { COMPREHENSIVE_RULES_CORPUS_ID, INDEXED_DB } from '../storage';
import type {
  AgentOrchestratorPort,
  GenerateEvent,
  LocalAiRuntimePort,
  SubmitTurnRequest,
  TurnEvent,
} from './contracts';
import {
  extractCitationsFromText,
  filterCitationsToAllowed,
  stripThinkTags,
} from './answer-postprocess';
import { validateCitationsByTier } from './citation-validate';
import { EntityExtractService } from './entity-extract.service';
import { INTENT_ROUTER, LOCAL_AI_RUNTIME } from './tokens';
import {
  endSpan,
  hashText,
  previewJson,
  runningSpan,
  startSpan,
  TurnTraceBuilder,
  type OpenTraceSpan,
  type TracePhase,
  type TraceSpan,
  type TraceSpanName,
} from './turn-trace';

const DEFAULT_MAX_TOOL_ROUNDS = 3;
const HARD_MAX_TOOL_ROUNDS = 5;
const HARD_MAX_TOOL_CALLS = 8;
const RAG_TOP_K = 6;
const CITATIONS_MAX_TOKENS = 256;
const MAX_AUDITOR_ROUNDS = 2;
const INTERPRETATION_MAX_TOKENS = 512;
/** Output budget for judge answers (Qwen3 CoT + structured Markdown). */
const ANSWER_MAX_TOKENS = 2048;
/**
 * Cap rule-text injected into the system prompt. Expand budget stays higher;
 * WebLLM local models (e.g. 4k context) cannot fit maxTokens=8000 of CR text.
 */
const PROMPT_CLOSURE_MAX_TOKENS = 600;

@Injectable()
export class AgentOrchestratorService implements AgentOrchestratorPort {
  private readonly intent = inject(INTENT_ROUTER);
  private readonly entityExtract = inject(EntityExtractService);
  private readonly runtime = inject(LOCAL_AI_RUNTIME);
  private readonly discovery = inject(ToolDiscoveryService);
  private readonly registry = inject(TOOL_REGISTRY);
  private readonly executor = inject(ToolExecutorService);
  private readonly rag = inject(LOCAL_RAG_ENGINE);
  private readonly rulesGraph = inject(RulesGraphService);
  private readonly db = inject(INDEXED_DB);

  private readonly cancelled = new Set<string>();

  async *submitTurn(req: SubmitTurnRequest): AsyncIterable<TurnEvent> {
    const turnId = crypto.randomUUID();
    this.cancelled.delete(req.conversationId);

    const trace = new TurnTraceBuilder(turnId, req.conversationId);
    const emit = (span: TraceSpan): TurnEvent => {
      trace.upsert(span);
      return { type: 'trace', span };
    };

    /** Emit a running span immediately so Flow Trace shows the stage as it starts. */
    const begin = function* (
      name: TraceSpanName,
      phase: TracePhase,
      summary: string,
      detail?: Record<string, unknown>,
    ): Generator<TurnEvent, OpenTraceSpan> {
      const open = startSpan(name, phase);
      yield emit(runningSpan(open, { summary, detail }));
      return open;
    };

    let assistantMessage = '';
    let answerCitations: string[] = [];
    let intentDomain: Domain = 'judge';
    let turnRegime: 'local' | 'global' = 'local';
    let allowedCitationRefs = new Set<string>();
    let turnSeeds: string[] = [];
    let turnReachByRef: Record<string, RuleReachKind> = {};
    let turnRuleSetNodes: RulesGraphNode[] = [];
    let turnEnglishCanonicals: string[] = [];
    let injectedRuleRefs: string[] = [];
    let systemPromptChars = 0;
    /** Open while user-visible answer tokens are streaming (`llm_generate_answer`). */
    let answerGenOpen: OpenTraceSpan | null = null;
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
    }.bind(this);

    try {
      {
        const open = yield* begin('input', 'classifying', 'Receiving user message…');
        yield emit(
          endSpan(open, {
            ok: true,
            summary: 'User message received',
            detail: {
              turnId,
              conversationId: req.conversationId,
              message: req.message,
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

      {
        const open = yield* begin('mcp_sync', 'tooling', 'Syncing MCP tools…');
        try {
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
          const message =
            error instanceof Error
              ? error.message
              : 'Failed to discover MCP tools.';
          yield emit(
            endSpan(open, {
              ok: false,
              summary: 'MCP discovery failed',
              phase: 'error',
              detail: { error: message },
            }),
          );
          yield* finish(false, {
            code: 'mcp_discovery_failed',
            message,
          });
          return;
        }
      }

      const inventoryTools = this.registry.list().map((t) => t.name);
      const availableCorpora = [COMPREHENSIVE_RULES_CORPUS_ID];

      const classifyOpen = yield* begin(
        'intent',
        'classifying',
        'Classifying intent…',
      );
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

      yield emit(
        endSpan(classifyOpen, {
          ok: true,
          summary: `Intent ${intent.domain} (${intent.confidence.toFixed(2)})`,
          detail: {
            domain: intent.domain,
            confidence: intent.confidence,
            corpusId: intent.corpusId,
            source: 'llm',
            usedFallback: Boolean(intent.usedFallback),
            rawJsonPreview: intent.rawJsonPreview ?? null,
            languageCode: language.code,
            needsClarify: ambiguity.needsClarify,
          },
        }),
      );

      {
        const open = yield* begin(
          'language',
          'classifying',
          'Recording language…',
        );
        yield emit(
          endSpan(open, {
            ok: true,
            summary: `Language ${language.code} (${language.displayName})`,
            detail: {
              code: language.code,
              displayName: language.displayName,
              confidence: language.confidence,
              source: 'post_classify',
              usedFallback: Boolean(intent.usedFallback),
            },
          }),
        );
      }

      {
        const open = yield* begin(
          'ambiguity',
          'classifying',
          'Checking ambiguity…',
        );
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
              source: 'post_classify',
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
        answerGenOpen = yield* begin(
          'llm_generate_answer',
          'generating',
          'Localizing clarify…',
          { stream: false, purpose: 'answer' },
        );
        assistantMessage = text;
        yield { type: 'token', text };
        {
          const open = answerGenOpen;
          answerGenOpen = null;
          yield emit(
            endSpan(open, {
              ok: true,
              summary: 'Clarify localized',
              phase: 'done',
              detail: {
                tokenCount: text.length,
                stream: false,
                purpose: 'answer',
              },
            }),
          );
        }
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
        answerGenOpen = yield* begin(
          'llm_generate_answer',
          'generating',
          'Localizing out-of-scope…',
          { stream: false, purpose: 'answer' },
        );
        assistantMessage = text;
        yield { type: 'token', text };
        {
          const open = answerGenOpen;
          answerGenOpen = null;
          yield emit(
            endSpan(open, {
              ok: true,
              summary: 'Out-of-scope localized',
              phase: 'done',
              detail: {
                tokenCount: text.length,
                stream: false,
                purpose: 'answer',
              },
            }),
          );
        }
        yield* finish();
        return;
      }

      const inventoryDescriptors = this.registry
        .list()
        .filter((tool) => isAllowedToolName(tool.name));
      const inventoryNames = inventoryDescriptors.map((tool) => tool.name);

      // Pre-RAG entity extract → selective research tools (2A: orchestrator executes).
      yield { type: 'status', phase: 'tooling' };
      const extractOpen = yield* begin(
        'entity_extract',
        'classifying',
        'Extracting entities…',
      );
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
        answerGenOpen = yield* begin(
          'llm_generate_answer',
          'generating',
          'Localizing entity clarify…',
          { stream: false, purpose: 'answer' },
        );
        assistantMessage = text;
        yield { type: 'token', text };
        {
          const open = answerGenOpen;
          answerGenOpen = null;
          yield emit(
            endSpan(open, {
              ok: true,
              summary: 'Entity clarify localized',
              phase: 'done',
              detail: {
                tokenCount: text.length,
                stream: false,
                purpose: 'answer',
              },
            }),
          );
        }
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

      const resolution = resolveEntityBuckets({
        cardNames: entities.cardNames,
        keywordPhrases: entities.keywordPhrases,
        abilityPhrases: entities.abilityPhrases,
      });
      {
        const resolveOpen = yield* begin(
          'entity_resolution',
          'classifying',
          'Resolving entity buckets…',
        );
        yield emit(
          endSpan(resolveOpen, {
            ok: true,
            summary: `Resolved ${resolution.decompositions.length} phrases (${resolution.cardNamesForLookup.length} card lookups)`,
            detail: {
              decompositions: resolution.decompositions,
              cardNamesForLookup: resolution.cardNamesForLookup,
              keywordsToEnsure: resolution.keywordsToEnsure,
            },
          }),
        );
      }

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

      // Phase 2: card lookup only for non-descriptive cardNames that missed glossary.
      const cardCalls: { name: string; args: Record<string, unknown> }[] = [];
      if (inventoryNames.includes('get_card_by_name')) {
        for (const cardName of resolution.cardNamesForLookup) {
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
      const ragQuery = [req.message, ...englishCanonicals].join('\n');

      let passages: RagPassage[] = [];
      let ragVersion: string | null = null;
      let closure: GraphExpandResult | null = null;
      let interpretationPlan: InterpretationPlan = { steps: [] };
      let ruleSetNodes: RulesGraphNode[] = [];

      if (intent.corpusId === COMPREHENSIVE_RULES_CORPUS_ID) {
        yield { type: 'status', phase: 'retrieving' };
        {
          const statusOpen = yield* begin(
            'rag_status',
            'retrieving',
            'Checking RAG index…',
          );
          try {
            const status = await this.rag.indexStatus(
              COMPREHENSIVE_RULES_CORPUS_ID,
            );
            ragVersion = status.version;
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

            const retrieveOpen = yield* begin(
              'rag_retrieve',
              'retrieving',
              'Retrieving passages…',
            );
            try {
              if (status.ready) {
                passages = await this.rag.retrieve({
                  corpusId: COMPREHENSIVE_RULES_CORPUS_ID,
                  text: ragQuery,
                  topK: RAG_TOP_K,
                  ruleIds: glossaryRuleIds,
                });
                for (const p of passages) {
                  passageIds.push(p.id);
                }
                yield emit(
                  endSpan(retrieveOpen, {
                    ok: true,
                    summary: `Retrieved ${passages.length} passages`,
                    detail: {
                      query: ragQuery,
                      topK: RAG_TOP_K,
                      englishCanonicals,
                      ruleIds: glossaryRuleIds,
                      passages: passages.map((p) => ({
                        id: p.id,
                        ruleRef: p.ruleRef ?? null,
                        score: p.score,
                        text: p.text,
                      })),
                    },
                  }),
                );
              } else {
                yield emit(
                  endSpan(retrieveOpen, {
                    ok: false,
                    summary: 'Skipped retrieve — index not ready',
                    detail: {
                      query: ragQuery,
                      topK: RAG_TOP_K,
                      englishCanonicals,
                      ruleIds: glossaryRuleIds,
                    },
                  }),
                );
              }
            } catch (error) {
              yield emit(
                endSpan(retrieveOpen, {
                  ok: false,
                  summary: 'RAG retrieve failed',
                  detail: {
                    outcome: 'error',
                    error:
                      error instanceof Error
                        ? error.message
                        : 'retrieve failed',
                  },
                }),
              );
            }
          } catch (error) {
            yield emit(
              endSpan(statusOpen, {
                ok: false,
                summary: 'RAG status failed',
                detail: {
                  outcome: 'error',
                  error:
                    error instanceof Error ? error.message : 'status failed',
                },
              }),
            );
          }
        }

        // Graph expand + auditor loop (maxRounds=2). Separate from interpretation plan.
        try {
          const graph = await this.rulesGraph.ensureLoaded();
          let seeds = uniqueRefs([
            ...glossaryRuleIds,
            ...passages
              .map((p) => p.ruleRef)
              .filter((r): r is string => Boolean(r)),
          ]);
          let auditorRound = 0;
          let lastAudit = auditRuleCoverage({
            ruleSet: [],
            glossaryRuleIds,
            budgetHit: false,
            round: 0,
          });

          while (auditorRound < MAX_AUDITOR_ROUNDS) {
            auditorRound += 1;
            const expandOpen = yield* begin(
              'graph_expand',
              'retrieving',
              'Expanding rules graph…',
            );
            closure = expandRulesClosure(
              graph,
              seeds,
              DEFAULT_GRAPH_EXPAND_BUDGET,
              {
                queryText: req.message,
                englishCanonicals,
                preferredRuleRefs: [
                  ...glossaryRuleIds,
                  ...passages
                    .map((p) => p.ruleRef)
                    .filter((r): r is string => Boolean(r)),
                ],
              },
            );
            ruleSetNodes = closure.ruleSet;
            turnSeeds = seeds;
            turnReachByRef = closure.reachByRef;
            turnRuleSetNodes = closure.ruleSet;
            const expandOutcome =
              closure.budgetHit || closure.relevancePruned
                ? 'budget_pruned'
                : 'success';
            yield emit(
              endSpan(expandOpen, {
                ok: true,
                summary: closure.relevancePruned
                  ? `Graph expand relevance pruned (${closure.ruleSet.length} rules)`
                  : closure.budgetHit
                    ? `Graph expand budget pruned (${closure.ruleSet.length} rules)`
                    : `Graph expand ${closure.ruleSet.length} rules depth ${closure.depthReached}`,
                detail: {
                  outcome: expandOutcome,
                  crVersion: closure.crVersion,
                  expandedFrom: closure.expandedFrom,
                  depthReached: closure.depthReached,
                  budgetHit: closure.budgetHit,
                  pruned: closure.pruned,
                  relevancePruned: closure.relevancePruned,
                  droppedRefs: closure.droppedRefs,
                  ruleRefs: closure.ruleSet.map((n) => n.ruleRef),
                  expansionTrail: closure.expansionTrail.slice(0, 80),
                  tokenEstimate: closure.tokenEstimate,
                  ragVersion,
                },
              }),
            );

            const unmappedKeywords = resolution.keywordsToEnsure.filter(
              (kw) => {
                const key = kw.trim().toLowerCase();
                return (
                  key &&
                  !englishCanonicals.includes(key) &&
                  !glossaryHits.has(key)
                );
              },
            );

            const auditorOpen = yield* begin(
              'auditor',
              'reasoning',
              `Auditing coverage (round ${auditorRound})…`,
            );
            lastAudit = auditRuleCoverage({
              ruleSet: closure.ruleSet,
              glossaryRuleIds,
              budgetHit: closure.budgetHit,
              pruned: closure.pruned,
              round: auditorRound,
              unmappedKeywords,
            });
            yield emit(
              endSpan(auditorOpen, {
                ok: true,
                summary: `Auditor ${lastAudit.coverage} (round ${lastAudit.round})`,
                detail: {
                  outcome:
                    lastAudit.coverage === 'undecidable'
                      ? 'undecidable'
                      : lastAudit.reason === 'budget_pruned'
                        ? 'budget_pruned'
                        : 'success',
                  decision: lastAudit.decision,
                  coverage: lastAudit.coverage,
                  gaps: lastAudit.gaps,
                  round: lastAudit.round,
                  reason: lastAudit.reason,
                  regime: lastAudit.regime,
                },
              }),
            );

            turnRegime = lastAudit.regime;

            if (
              lastAudit.coverage === 'complete' ||
              lastAudit.coverage === 'undecidable'
            ) {
              break;
            }
            if (auditorRound >= MAX_AUDITOR_ROUNDS) {
              break;
            }
            // Retry expand only for recoverable gaps.
            seeds = uniqueRefs([...seeds, ...lastAudit.gaps]);
          }

          allowedCitationRefs = new Set(ruleSetNodes.map((n) => n.ruleRef));
          turnEnglishCanonicals = englishCanonicals;
        } catch (error) {
          const open = yield* begin(
            'graph_expand',
            'retrieving',
            'Graph expand failed',
          );
          const err =
            error instanceof Error ? error : new Error('graph expand failed');
          yield emit(
            endSpan(open, {
              ok: false,
              summary: 'Graph expand failed',
              detail: {
                outcome: 'error',
                error: {
                  message: err.message,
                  name: err.name,
                  inputPreview: {
                    seeds: glossaryRuleIds.slice(0, 12),
                    passageRefs: passages
                      .map((p) => p.ruleRef)
                      .filter(Boolean)
                      .slice(0, 12),
                  },
                },
              },
            }),
          );
        }

        // Interpretation plan — failures must not emit graph_expand or flip regime.
        if (ruleSetNodes.length > 0) {
          try {
            if (this.runtime.isReady()) {
              const planRaw = await collectText(
                this.runtime.generate({
                  messages: [
                    {
                      role: 'user',
                      content: buildInterpretationPlanPrompt({
                        message: req.message,
                        ruleRefs: ruleSetNodes.map((n) => n.ruleRef),
                        languageCode: language.code,
                      }),
                    },
                  ],
                  stream: false,
                  temperature: 0,
                  maxTokens: INTERPRETATION_MAX_TOKENS,
                  responseFormat: { type: 'json_object' },
                }),
              );
              interpretationPlan = parseAndValidateInterpretationPlan(
                planRaw,
                new Set(ruleSetNodes.map((n) => n.ruleRef)),
              );
            }
          } catch {
            interpretationPlan = { steps: [] };
          }
          if (interpretationPlan.steps.length === 0) {
            interpretationPlan = buildFallbackInterpretationPlan(
              uniqueRefs([
                ...glossaryRuleIds,
                ...passages
                  .map((p) => p.ruleRef)
                  .filter((r): r is string => Boolean(r)),
              ]),
              ruleSetNodes,
            );
          }
        }
      }

      // WebLLM requires a single leading system message (SystemMessageOrderError).
      let systemContent = [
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
        .join('\n\n');

      if (passages.length > 0) {
        systemContent = mergeSystemWithPassages(
          systemContent,
          passagesToSystemMessage(passages).content,
        );
      }
      if (ruleSetNodes.length > 0) {
        const formatted = formatClosurePassagesWithRefs(
          ruleSetNodes,
          PROMPT_CLOSURE_MAX_TOKENS,
          {
            seeds: turnSeeds,
            reachByRef: turnReachByRef,
          },
        );
        injectedRuleRefs = formatted.injectedRuleRefs;
        systemContent = mergeSystemWithPassages(
          systemContent,
          formatted.text,
        );
      }

      const messages: ChatMessage[] = [
        {
          role: 'system',
          content: systemContent,
        },
      ];
      systemPromptChars = systemContent.length;

      {
        const open = yield* begin(
          'system_prompt',
          'tooling',
          'Building system prompt…',
        );
        yield emit(
          endSpan(open, {
            ok: true,
            summary: `System prompt ${systemContent.length} chars`,
            detail: {
              charLength: systemContent.length,
              hash: hashText(systemContent),
              content: systemContent,
              toolNames: tools.map((t) => t.name),
              systemCount: 1,
              regime: turnRegime,
              interpretationSteps: interpretationPlan.steps.length,
              promptClosureMaxTokens: PROMPT_CLOSURE_MAX_TOKENS,
              injectedRuleRefs,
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

        // Non-stream generate: model decides whether more tool data is needed
        // (WebLLM tool_calls only reliable with stream:false). No answer tokens here.
        const llmOpen = yield* begin(
          'llm_decision_reasoning',
          'tooling',
          `Deciding if more data is needed (round ${round + 1})…`,
          {
            round: round + 1,
            stream: false,
            purpose: 'need_more_data',
            toolsPassed: tools.map((t) => t.name),
          },
        );
        const events = await collectGenerate(
          this.runtime.generate({
            messages,
            tools,
            stream: false,
            maxTokens: ANSWER_MAX_TOKENS,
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
        const doneEvent = events.find(
          (e): e is Extract<GenerateEvent, { type: 'done' }> =>
            e.type === 'done',
        );
        const finishReason = doneEvent?.finishReason ?? null;

        yield emit(
          endSpan(llmOpen, {
            ok: true,
            summary:
              calls.length > 0
                ? `Needs more data — ${calls.length} tool call(s) (round ${round + 1})`
                : `Enough data — will stream answer (round ${round + 1})`,
            detail: {
              round: round + 1,
              modelId: loadedModelId(this.runtime),
              stream: false,
              purpose: 'need_more_data',
              needsMoreData: calls.length > 0,
              toolsPassed: tools.map((t) => t.name),
              toolCalls: calls.map((c) => ({
                id: c.id,
                name: c.name,
                argsJson: c.argsJson,
              })),
              tokenCount: tokenText.length,
              toolCallCount: calls.length,
              regime: turnRegime,
              finishReason,
            },
          }),
        );

        if (calls.length === 0) {
          // Always stream the user-visible answer (never dump non-stream tokenText).
          yield { type: 'status', phase: 'generating' };
          let streamFinishReason: string | null = null;
          answerGenOpen = yield* begin(
            'llm_generate_answer',
            'generating',
            'Streaming LLM answer…',
            { stream: true, purpose: 'answer' },
          );
          let streamed = 0;
          for await (const event of this.runtime.generate({
            messages,
            stream: true,
            maxTokens: ANSWER_MAX_TOKENS,
          })) {
            if (this.isCancelled(req.conversationId)) {
              const open = answerGenOpen;
              answerGenOpen = null;
              if (open) {
                yield emit(
                  endSpan(open, {
                    ok: false,
                    summary: 'LLM stream cancelled',
                    phase: 'error',
                    detail: {
                      tokenCount: streamed,
                      stream: true,
                      purpose: 'answer',
                      cancelled: true,
                    },
                  }),
                );
              }
              yield* finish(true);
              return;
            }
            if (event.type === 'token') {
              streamed += event.text.length;
              assistantMessage += event.text;
              yield { type: 'token', text: event.text };
            }
            if (event.type === 'done') {
              streamFinishReason = event.finishReason ?? null;
            }
          }
          {
            const open = answerGenOpen;
            answerGenOpen = null;
            if (open) {
              yield emit(
                endSpan(open, {
                  ok: true,
                  summary: 'LLM answer stream finished',
                  phase: 'done',
                  detail: {
                    modelId: loadedModelId(this.runtime),
                    stream: true,
                    purpose: 'answer',
                    tokenCount: streamed,
                    toolCallCount: 0,
                    finishReason: streamFinishReason,
                  },
                }),
              );
            }
          }

          if (streamFinishReason === 'length') {
            const budgetOpen = yield* begin(
              'llm_generate_answer',
              'error',
              'Generation budget exceeded…',
              { code: 'prompt_generation_budget', purpose: 'answer' },
            );
            yield emit(
              endSpan(budgetOpen, {
                ok: false,
                summary: 'Generation budget exceeded (finishReason=length)',
                detail: {
                  code: 'prompt_generation_budget',
                  finishReason: streamFinishReason,
                  systemChars: systemPromptChars,
                  injectedRuleCount: injectedRuleRefs.length,
                  injectedRuleRefs,
                  answerChars: assistantMessage.length,
                },
              }),
            );
            yield* finish(false, {
              code: 'prompt_generation_budget',
              message:
                'The local model hit the generation length limit before finishing a grounded answer. Try a shorter question or reduce prompt size.',
            });
            return;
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
            const toolOpen = yield* begin(
              'tool_call',
              'tooling',
              `Calling ${call.name}…`,
              { name: call.name },
            );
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

          const toolOpen = yield* begin(
            'tool_call',
            'tooling',
            `Calling ${call.name}…`,
            { name: call.name, args },
          );
          yield { type: 'tool_start', name: call.name, args };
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
                result: result.ok
                  ? result.structuredContent
                  : { error: result.errorMessage },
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
      let finalFinishReason: string | null = null;
      {
        answerGenOpen = yield* begin(
          'llm_generate_answer',
          'generating',
          'Streaming final LLM answer…',
          { stream: true, purpose: 'answer' },
        );
        let streamed = 0;
        for await (const event of this.runtime.generate({
          messages,
          stream: true,
          maxTokens: ANSWER_MAX_TOKENS,
        })) {
          if (this.isCancelled(req.conversationId)) {
            const open = answerGenOpen;
            answerGenOpen = null;
            if (open) {
              yield emit(
                endSpan(open, {
                  ok: false,
                  summary: 'Final LLM stream cancelled',
                  phase: 'error',
                  detail: {
                    tokenCount: streamed,
                    stream: true,
                    purpose: 'answer',
                    cancelled: true,
                  },
                }),
              );
            }
            yield* finish(true);
            return;
          }
          if (event.type === 'token') {
            streamed += event.text.length;
            assistantMessage += event.text;
            yield { type: 'token', text: event.text };
          }
          if (event.type === 'done') {
            finalFinishReason = event.finishReason ?? null;
          }
        }
        {
          const open = answerGenOpen;
          answerGenOpen = null;
          if (open) {
            yield emit(
              endSpan(open, {
                ok: true,
                summary: 'Final LLM answer stream finished',
                phase: 'done',
                detail: {
                  modelId: loadedModelId(this.runtime),
                  stream: true,
                  purpose: 'answer',
                  tokenCount: streamed,
                  toolCallCount: 0,
                  finishReason: finalFinishReason,
                },
              }),
            );
          }
        }
      }

      if (finalFinishReason === 'length') {
        const budgetOpen = yield* begin(
          'llm_generate_answer',
          'error',
          'Generation budget exceeded…',
          { code: 'prompt_generation_budget', purpose: 'answer' },
        );
        yield emit(
          endSpan(budgetOpen, {
            ok: false,
            summary: 'Generation budget exceeded (finishReason=length)',
            detail: {
              code: 'prompt_generation_budget',
              finishReason: finalFinishReason,
              systemChars: systemPromptChars,
              injectedRuleCount: injectedRuleRefs.length,
              injectedRuleRefs,
              answerChars: assistantMessage.length,
            },
          }),
        );
        yield* finish(false, {
          code: 'prompt_generation_budget',
          message:
            'The local model hit the generation length limit before finishing a grounded answer. Try a shorter question or reduce prompt size.',
        });
        return;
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

async function collectText(
  iterable: AsyncIterable<GenerateEvent>,
): Promise<string> {
  const parts: string[] = [];
  for await (const event of iterable) {
    if (event.type === 'token') {
      parts.push(event.text);
    }
  }
  return parts.join('').trim();
}
