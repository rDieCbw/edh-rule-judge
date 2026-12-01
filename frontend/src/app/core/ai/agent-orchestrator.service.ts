import { Injectable, inject } from '@angular/core';

import type { ChatMessage, Domain } from '../../shared';
import {
  ambiguityFromClassify,
  buildAmbiguityVsPlanPrompt,
  buildClarifyLocalizePrompt,
  buildJudgeSystemPrompt,
  buildOutOfScopeLocalizePrompt,
  clarifyFallbackMessage,
  extractKeywordAbilityLexiconFromResearch,
  outOfScopeFallbackMessage,
  parseAmbiguityVsPlanResult,
  reconcileAssumptionsWithGroundedKeywords,
  rejectImpossibleCombatRoleAssumptions,
  replaceJudgeCitationsMarkdown,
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
  buildHintTokenSet,
  buildPhasedInterpretationPlanFromTrail,
  expandRulesClosure,
  formatClosurePassagesWithRefs,
  LOCAL_RAG_ENGINE,
  mergeSystemWithPassages,
  passagesToSystemMessage,
  resolveEntityBuckets,
  RulesGraphService,
  structuralContrastKeepRefs,
  uniqueRefs,
  type AuditorCoverage,
  type AuditorResult,
  type AuditorScope,
  type CoverageCause,
  type CoverageRegime,
  type DegradedReason,
  type ExpansionTrailEntry,
  type GraphExpandResult,
  type InsufficientReason,
  type RagPassage,
  type RuleReachKind,
  type RulesGraphDocument,
  type RulesGraphNode,
} from '../rag';
import { COMPREHENSIVE_RULES_CORPUS_ID, INDEXED_DB } from '../storage';
import type {
  AgentOrchestratorPort,
  GenerateEvent,
  LocalAiRuntimePort,
  QuestionKind,
  SubmitTurnRequest,
  TurnEvent,
} from './contracts';
import {
  extractCitationsFromText,
  extractThinkBlocks,
  filterCitationsToAllowed,
  type VerdictValue,
} from './answer-postprocess';
import {
  buildGameStateFromBoardExtract,
  canResolveGameState,
  compactFinalObjects,
  mergeGameStateIntoAmbiguity,
  resolveSituational,
  type GameState,
  type ResolutionTrail,
  type ResolveOutcome,
  type ScryfallCardLike,
} from '../game-state';
import {
  buildNarrativeFromTrail,
  finalizeAuthoritativeCitations,
  renderChronology,
  validateResolutionTrail,
  type NarrativeBundle,
  type ProcessingResult,
} from '../engine';
import {
  applyOverlay,
  decisiveHypotheses,
  overlayAssumptionLines,
  proposeCombatRolesHypothesis,
  type HypothesisOverlay,
} from '../facts';
import { EntityExtractService } from './entity-extract.service';
import {
  buildDeterministicEnginePayload,
  enrichEngineExplanation,
} from './enrich-engine-explanation';
import { streamJudgeMarkdownAnswer } from './stream-judge-answer';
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
const MAX_AUDITOR_ROUNDS = 2;
/** Cap for need-more-data JSON decisions (not free-form CoT). */
const DECISION_REASONING_MAX_TOKENS = 200;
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
    let turnScope: AuditorScope = 'local';
    let turnCoverageRegime: CoverageRegime = 'best_effort';
    let turnInsufficientReason: InsufficientReason | undefined;
    let turnCoverageCause: CoverageCause | undefined;
    let turnQuestionKind: QuestionKind = 'rule_interpretation';
    let auditorCoverage: AuditorCoverage | null = null;
    let allowedCitationRefs = new Set<string>();
    let turnSeeds: string[] = [];
    let turnReachByRef: Record<string, RuleReachKind> = {};
    let turnRuleSetNodes: RulesGraphNode[] = [];
    let turnEnglishCanonicals: string[] = [];
    let turnRequiredChecks: string[] = [];
    let turnExpansionTrail: ExpansionTrailEntry[] = [];
    let turnGlossarySeeds: string[] = [];
    let injectedRuleRefs: string[] = [];
    let systemPromptChars = 0;
    let loadedGraphEdges: RulesGraphDocument['edges'] = [];
    let ambiguity = ambiguityFromClassify({
      needsClarify: false,
      questions: [],
      assumptions: [],
    });
    let extractCardNames: string[] = [];
    let extractKeywordPhrases: string[] = [];
    let answerSource:
      | 'markdown_stream'
      | 'markdown_fallback'
      | 'deterministic_narrative'
      | 'llm_enrichment'
      | 'deterministic_fallback'
      | null = null;
    let doneFinalText: string | undefined;
    /** When false, persist assistantMessage but do not replace the live streamed bubble. */
    let applyLiveFinalText = true;
    let structuredVerdict: VerdictValue | null = null;
    /** Answer body when parsed from Markdown stream (not Thinking preamble). */
    let structuredAnswerBody: string | null = null;
    let answerDegraded = false;
    let answerDegradedReason: DegradedReason | null = null;
    let finishCitationWarning: string | null = null;
    /** Clarify answers must not require CR citations. */
    let answerKind: 'clarify' | 'rules_answer' = 'rules_answer';
    let turnGameState: GameState | null = null;
    let turnResolutionTrail: ResolutionTrail | null = null;
    let turnNarrativeBundle: NarrativeBundle | null = null;
    let turnProcessingResult: ProcessingResult | null = null;
    let turnOmittedPinRefs: string[] = [];
    /** True when trailValidation.ok for the current resolution trail. */
    let turnTrailValidationOk = false;
    /**
     * Explanation-only coverage alias (pin/auditor). Distinct from engine resolution.
     * Never treat pinOverflow as undecidable game state when engine answered.
     */
    let turnExplanationCoverage: CoverageRegime = 'best_effort';
    /** Hypothesis overlay used for conditional combat simulation (canonical GS unchanged). */
    let turnHypothesisOverlay: HypothesisOverlay | null = null;
    /** When true, answer must stay Conditional (hypothesis assumption). */
    let turnHypothesisConditional = false;
    /** Open while user-visible answer is generating (`llm_generate_answer`). */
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
      turnQuestionKind = intent.questionKind ?? 'rule_interpretation';
      const language = intent.language;
      ambiguity = ambiguityFromClassify({
        needsClarify: false,
        questions: [],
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
            questionKind: turnQuestionKind,
            needsClarify: intent.needsClarify,
            assumptions: intent.assumptions,
            assumptionsRole: 'hypothesis',
            authoritativeBoard: false,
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
      extractCardNames = entities.cardNames;
      extractKeywordPhrases = entities.keywordPhrases;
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
        answerKind = 'clarify';
        finishCitationWarning = null;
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
                answerKind: 'clarify',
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

      // Ensure keyword-abilities lexicon for assumption reconcile (tool-sourced, not FE table).
      if (
        englishCanonicals.length > 0 &&
        extractKeywordAbilityLexiconFromResearch(researchResults).length === 0 &&
        inventoryNames.includes('get_catalog')
      ) {
        yield* runResearchCall(
          { name: 'get_catalog', args: { name: 'keyword-abilities' } },
          'other',
        );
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
      if (
        researchResults.some(
          (r) =>
            r.name === 'get_catalog' &&
            String(r.args['name'] ?? '')
              .replace(/_/g, '-')
              .includes('keyword-abilities'),
        )
      ) {
        answerToolNames.add('get_catalog');
      }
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

      // Situational GameState snapshot (defaults + Scryfall-enriched objects).
      {
        const gsOpen = yield* begin(
          'game_state_build',
          'reasoning',
          'Building game-state snapshot…',
        );
        try {
          const cards = extractScryfallCardsFromResearch(researchResults);
          const built = buildGameStateFromBoardExtract({
            message: req.message,
            questionKind: turnQuestionKind,
            keywordPhrases: extractKeywordPhrases,
            cardNames: extractCardNames,
            cards,
          });
          turnGameState = built.state;
          const gate = canResolveGameState(built.state);
          yield emit(
            endSpan(gsOpen, {
              ok: built.validationOk,
              summary: built.validationOk
                ? `GameState ready (${built.state.objects.length} objects)`
                : `GameState incomplete (${built.state.objects.length} objects)`,
              detail: {
                validationOk: built.validationOk,
                validationErrors: built.validationErrors,
                objectCount: built.state.objects.length,
                unknownSlots: built.state.meta.unknownSlots,
                assumptions: built.state.meta.assumptions,
                questionGoal: built.state.meta.questionGoal,
                questionKind: turnQuestionKind,
                combat: built.state.combat,
                facts: built.factLedger.facts,
                canResolve: gate.canResolve,
                authority: 'structural_gamestate',
                decisiveSlots: gate.decisiveSlots.map((s) => s.id),
              },
            }),
          );

          // Structural gate: decisive gaps → hypothesis overlay sim, else clarify.
          const expectBoardSim =
            turnQuestionKind === 'state_resolution' ||
            built.state.meta.questionGoal.kind === 'combat_result' ||
            built.state.meta.questionGoal.kind === 'sba_outcome';
          if (expectBoardSim && !gate.canResolve) {
            const overlay = proposeCombatRolesHypothesis(built.state);
            const canOverlaySim =
              overlay !== null &&
              decisiveHypotheses(overlay).length > 0 &&
              built.state.meta.questionGoal.kind === 'combat_result';

            if (canOverlaySim && overlay) {
              turnHypothesisOverlay = overlay;
              turnHypothesisConditional = true;
              const simulated = applyOverlay(built.state, overlay);
              // Canonical GameState stays unresolved; trail comes from overlay copy.
              const resolveOpen = yield* begin(
                'game_state_resolve',
                'reasoning',
                'Resolving under hypothesis overlay…',
              );
              try {
                turnResolutionTrail = resolveSituational(simulated);
                const cited = turnResolutionTrail.citedRuleRefs.filter(
                  (r) => r !== '500.1',
                );
                const trailCheck = validateResolutionTrail(
                  simulated,
                  turnResolutionTrail,
                );
                turnTrailValidationOk = trailCheck.ok;
                if (
                  !trailCheck.ok &&
                  turnResolutionTrail.outcome === 'answered'
                ) {
                  turnResolutionTrail = {
                    ...turnResolutionTrail,
                    outcome: 'no_resolution',
                    answerSummary: `Simulation inconsistent: ${trailCheck.reasons.join('; ')}`,
                  };
                  turnTrailValidationOk = false;
                }
                if (turnResolutionTrail.outcome === 'answered') {
                  turnSeeds = uniqueRefs([...turnSeeds, ...cited]);
                  turnGlossarySeeds = uniqueRefs([
                    ...turnGlossarySeeds,
                    ...cited,
                  ]);
                  // Trail cites are SoT for applicable checks — do not keep catalog siblings (e.g. 704.5f).
                  turnRequiredChecks = uniqueRefs(cited);
                  for (const ref of cited) {
                    allowedCitationRefs.add(ref);
                  }
                  ambiguity = {
                    ...ambiguity,
                    assumptions: [
                      ...ambiguity.assumptions,
                      ...overlayAssumptionLines(overlay),
                    ],
                  };
                }
                yield emit(
                  endSpan(resolveOpen, {
                    ok: turnResolutionTrail.outcome === 'answered',
                    summary: `Hypothesis overlay resolve ${turnResolutionTrail.outcome}`,
                    detail: {
                      outcome: turnResolutionTrail.outcome,
                      answerSummary: turnResolutionTrail.answerSummary ?? null,
                      citedRuleRefs: cited,
                      stepCount: turnResolutionTrail.steps.length,
                      steps: turnResolutionTrail.steps,
                      trailValidation: trailCheck,
                      finalObjects: compactFinalObjects(
                        turnResolutionTrail.finalState,
                      ),
                      hypothesisOverlay: overlay.hypotheses,
                      canonicalCanResolve: false,
                      canonicalCombat: built.state.combat,
                      phase: 'hypothesis_overlay',
                    },
                  }),
                );
              } catch (error) {
                yield emit(
                  endSpan(resolveOpen, {
                    ok: false,
                    summary: 'Hypothesis overlay resolve failed',
                    detail: {
                      error:
                        error instanceof Error
                          ? error.message
                          : 'hypothesis_overlay_resolve',
                    },
                  }),
                );
                turnHypothesisOverlay = null;
                turnHypothesisConditional = false;
              }

              if (
                !turnResolutionTrail ||
                turnResolutionTrail.outcome !== 'answered'
              ) {
                // Fall through to clarify when overlay sim did not answer.
                const questions =
                  gate.decisiveSlots.map((s) => s.question).length > 0
                    ? gate.decisiveSlots.map((s) => s.question)
                    : built.state.meta.unknownSlots.map((s) => s.question);
                yield { type: 'status', phase: 'generating' };
                answerKind = 'clarify';
                finishCitationWarning = null;
                const text = await localizeOrFallback(
                  this.runtime,
                  buildClarifyLocalizePrompt(
                    language,
                    questions.length
                      ? questions
                      : [
                          'Could you specify the creatures’ power/toughness, abilities, and who is attacking or blocking?',
                        ],
                  ),
                  clarifyFallbackMessage(
                    language,
                    questions.length
                      ? questions
                      : [
                          'Could you specify the creatures’ power/toughness, abilities, and who is attacking or blocking?',
                        ],
                  ),
                );
                answerGenOpen = yield* begin(
                  'llm_generate_answer',
                  'generating',
                  'Structural gap — clarifying…',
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
                      summary: 'Clarify after failed hypothesis overlay',
                      phase: 'done',
                      detail: {
                        authority: 'structural_gamestate',
                        canResolve: false,
                        decisiveSlots: gate.decisiveSlots.map((s) => s.id),
                        purpose: 'answer',
                        answerKind: 'clarify',
                        answerSource: 'markdown_fallback',
                      },
                    }),
                  );
                }
                yield* finish();
                return;
              }
              // Overlay answered — continue pipeline with Conditional authority.
            } else {
              const questions =
                gate.decisiveSlots.map((s) => s.question).length > 0
                  ? gate.decisiveSlots.map((s) => s.question)
                  : built.state.meta.unknownSlots.map((s) => s.question);
              yield { type: 'status', phase: 'generating' };
              answerKind = 'clarify';
              finishCitationWarning = null;
              const text = await localizeOrFallback(
                this.runtime,
                buildClarifyLocalizePrompt(
                  language,
                  questions.length
                    ? questions
                    : [
                        'Could you specify the creatures’ power/toughness, abilities, and who is attacking or blocking?',
                      ],
                ),
                clarifyFallbackMessage(
                  language,
                  questions.length
                    ? questions
                    : [
                        'Could you specify the creatures’ power/toughness, abilities, and who is attacking or blocking?',
                      ],
                ),
              );
              answerGenOpen = yield* begin(
                'llm_generate_answer',
                'generating',
                'Structural gap — clarifying…',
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
                    summary: 'Clarify after structural GameState gate',
                    phase: 'done',
                    detail: {
                      authority: 'structural_gamestate',
                      canResolve: false,
                      decisiveSlots: gate.decisiveSlots.map((s) => s.id),
                      purpose: 'answer',
                      answerKind: 'clarify',
                      answerSource: 'markdown_fallback',
                    },
                  }),
                );
              }
              yield* finish();
              return;
            }
          }
        } catch (error) {
          yield emit(
            endSpan(gsOpen, {
              ok: false,
              summary: 'GameState build failed',
              detail: {
                error:
                  error instanceof Error ? error.message : 'game_state_build',
              },
            }),
          );
        }
      }

      // Stage 6 early: engine resolve before explanation retrieval when board is executable.
      const earlyGate = canResolveGameState(turnGameState);
      const expectSimulationEarly =
        turnQuestionKind === 'state_resolution' ||
        turnGameState?.meta.questionGoal.kind === 'combat_result' ||
        turnGameState?.meta.questionGoal.kind === 'sba_outcome' ||
        (turnGameState?.objects.length ?? 0) > 0;
      if (
        turnGameState &&
        earlyGate.canResolve &&
        expectSimulationEarly &&
        (turnGameState.meta.questionGoal.kind === 'combat_result' ||
          turnGameState.meta.questionGoal.kind === 'sba_outcome' ||
          turnQuestionKind === 'state_resolution')
      ) {
        const resolveOpen = yield* begin(
          'game_state_resolve',
          'reasoning',
          'Resolving game-state machine…',
        );
        try {
          turnResolutionTrail = resolveSituational(turnGameState);
          const cited = turnResolutionTrail.citedRuleRefs.filter(
            (r) => r !== '500.1',
          );
          const trailCheck = validateResolutionTrail(
            turnGameState,
            turnResolutionTrail,
          );
          turnTrailValidationOk = trailCheck.ok;
          if (!trailCheck.ok && turnResolutionTrail.outcome === 'answered') {
            turnResolutionTrail = {
              ...turnResolutionTrail,
              outcome: 'no_resolution',
              answerSummary: `Simulation inconsistent: ${trailCheck.reasons.join('; ')}`,
            };
            turnTrailValidationOk = false;
          }
          if (turnResolutionTrail.outcome === 'answered') {
            turnSeeds = uniqueRefs([...turnSeeds, ...cited]);
            turnGlossarySeeds = uniqueRefs([...turnGlossarySeeds, ...cited]);
            // Trail cites are SoT for applicable checks — do not keep catalog siblings (e.g. 704.5f).
            turnRequiredChecks = uniqueRefs(cited);
            for (const ref of cited) {
              allowedCitationRefs.add(ref);
            }
          }
          yield emit(
            endSpan(resolveOpen, {
              ok: turnResolutionTrail.outcome === 'answered',
              summary: `Resolve ${turnResolutionTrail.outcome}`,
              detail: {
                outcome: turnResolutionTrail.outcome,
                answerSummary: turnResolutionTrail.answerSummary ?? null,
                citedRuleRefs: cited,
                stepCount: turnResolutionTrail.steps.length,
                steps: turnResolutionTrail.steps,
                trailValidation: trailCheck,
                finalObjects: compactFinalObjects(
                  turnResolutionTrail.finalState,
                ),
                phase: 'before_explanation_retrieval',
              },
            }),
          );
          if (
            turnResolutionTrail.outcome === 'insufficient_state' ||
            turnResolutionTrail.outcome === 'no_resolution'
          ) {
            const questions =
              turnGameState.meta.unknownSlots.map((s) => s.question).length > 0
                ? turnGameState.meta.unknownSlots.map((s) => s.question)
                : [
                    'Could you specify the creatures’ power/toughness, abilities, and who is attacking or blocking?',
                  ];
            yield { type: 'status', phase: 'generating' };
            answerKind = 'clarify';
            finishCitationWarning = null;
            const text = await localizeOrFallback(
              this.runtime,
              buildClarifyLocalizePrompt(language, questions),
              clarifyFallbackMessage(language, questions),
            );
            answerGenOpen = yield* begin(
              'llm_generate_answer',
              'generating',
              'Simulation incomplete — clarifying…',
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
                  summary: 'Clarify after incomplete simulation',
                  phase: 'done',
                  detail: {
                    resolveOutcome: turnResolutionTrail.outcome,
                    purpose: 'answer',
                    answerKind: 'clarify',
                    answerSource: 'markdown_fallback',
                  },
                }),
              );
            }
            yield* finish();
            return;
          }
        } catch (error) {
          yield emit(
            endSpan(resolveOpen, {
              ok: false,
              summary: 'Game-state resolve failed',
              detail: {
                error:
                  error instanceof Error
                    ? error.message
                    : 'game_state_resolve',
              },
            }),
          );
        }
      }

      let passages: RagPassage[] = [];
      let ragVersion: string | null = null;
      let closure: GraphExpandResult | null = null;
      let interpretationPlan: InterpretationPlan = { phases: [], steps: [] };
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

        // Graph expand (mechanical) + auditor (semantic prune / REQUIRES_CHECK).
        try {
          const graph = await this.rulesGraph.ensureLoaded();
          loadedGraphEdges = graph.edges;
          let seeds = uniqueRefs([
            ...glossaryRuleIds,
            ...passages
              .map((p) => p.ruleRef)
              .filter((r): r is string => Boolean(r)),
          ]);
          let auditorRound = 0;
          let lastAudit: AuditorResult = {
            coverage: 'complete',
            gaps: [],
            round: 0,
            decision: 'init',
            reason: 'complete',
            scope: 'local',
            coverageRegime: 'best_effort',
            catalogCoverage: {
              applicableRequiresChecks: [],
              present: [],
              missing: [],
            },
          };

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
              undefined,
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
            turnSeeds = seeds;
            turnGlossarySeeds = glossaryRuleIds;
            turnReachByRef = closure.reachByRef;
            turnExpansionTrail = closure.expansionTrail;
            yield emit(
              endSpan(expandOpen, {
                ok: true,
                summary: `Graph expand ${closure.ruleSet.length} rules depth ${closure.depthReached}`,
                detail: {
                  outcome: 'success',
                  crVersion: closure.crVersion,
                  expandedFrom: closure.expandedFrom,
                  depthReached: closure.depthReached,
                  budgetHit: false,
                  pruned: false,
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
            const structuralCombat =
              turnResolutionTrail?.finalState?.combat ??
              turnGameState?.combat ??
              null;
            const pass = auditRuleCoverage({
              ruleSet: closure.ruleSet,
              glossaryRuleIds,
              droppedRefs: closure.droppedRefs,
              round: auditorRound,
              unmappedKeywords,
              graph,
              hints: {
                queryText: req.message,
                englishCanonicals,
                preferredRuleRefs: [
                  ...glossaryRuleIds,
                  ...passages
                    .map((p) => p.ruleRef)
                    .filter((r): r is string => Boolean(r)),
                ],
              },
              reachByRef: closure.reachByRef,
              structuralKeepRefs: structuralContrastKeepRefs(structuralCombat),
            });
            lastAudit = pass.audit;
            ruleSetNodes = pass.finalRuleSet;
            turnRuleSetNodes = pass.finalRuleSet;
            // When the engine already answered, applicable checks come from the trail — not the full catalog.
            if (
              turnResolutionTrail?.outcome === 'answered' &&
              turnTrailValidationOk
            ) {
              turnRequiredChecks = uniqueRefs(
                turnResolutionTrail.citedRuleRefs.filter((r) => r !== '500.1'),
              );
            } else {
              turnRequiredChecks = pass.requiredChecks;
            }
            for (const ref of pass.resurrectedRefs) {
              turnReachByRef = {
                ...turnReachByRef,
                [ref]: 'requires_check',
              };
            }
            for (const ref of pass.requiredChecks) {
              if (!turnReachByRef[ref]) {
                turnReachByRef = {
                  ...turnReachByRef,
                  [ref]: 'requires_check',
                };
              }
            }
            yield emit(
              endSpan(auditorOpen, {
                ok: true,
                summary: `Auditor ${lastAudit.coverage} (round ${lastAudit.round})`,
                detail: {
                  outcome:
                    lastAudit.coverage === 'undecidable'
                      ? 'undecidable'
                      : lastAudit.coverage === 'gaps'
                        ? 'gaps'
                        : 'success',
                  decision: lastAudit.decision,
                  coverage: lastAudit.coverage,
                  /** Explanation-only: retrieved graph dependency closure, not game coverage. */
                  dependencyClosure:
                    lastAudit.coverageRegime === 'guaranteed'
                      ? 'complete'
                      : lastAudit.coverageRegime === 'insufficient'
                        ? 'incomplete'
                        : 'best_effort',
                  explanationScope: 'retrieved_rule_graph',
                  gaps: lastAudit.gaps,
                  round: lastAudit.round,
                  reason: lastAudit.reason,
                  scope: lastAudit.scope,
                  regime: lastAudit.coverageRegime,
                  coverageRegime: lastAudit.coverageRegime,
                  insufficientReason: lastAudit.insufficientReason ?? null,
                  coverageCause: lastAudit.coverageCause ?? null,
                  questionKind: turnQuestionKind,
                  catalogCoverage: lastAudit.catalogCoverage,
                  ruleRefs: pass.finalRuleSet.map((n) => n.ruleRef),
                  requiredChecks: pass.requiredChecks,
                  requiredChecksRole: 'explanation_pins_only',
                  droppedRefs: [
                    ...closure.droppedRefs,
                    ...pass.auditorDroppedRefs,
                  ],
                  resurrectedRefs: pass.resurrectedRefs,
                },
              }),
            );

            turnScope = lastAudit.scope;
            turnCoverageRegime = lastAudit.coverageRegime;
            turnExplanationCoverage = lastAudit.coverageRegime;
            turnInsufficientReason =
              lastAudit.insufficientReason ?? turnInsufficientReason;
            turnCoverageCause =
              lastAudit.coverageCause ?? turnCoverageCause;
            auditorCoverage = lastAudit.coverage;

            if (
              lastAudit.coverage === 'complete' ||
              lastAudit.coverage === 'undecidable'
            ) {
              break;
            }
            if (auditorRound >= MAX_AUDITOR_ROUNDS) {
              break;
            }
            // Targeted re-expand for recoverable gaps.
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

        // Interpretation plan — graph-derived phases are SoT (not LLM flat steps).
        if (ruleSetNodes.length > 0) {
          const planSeeds = uniqueRefs([
            ...glossaryRuleIds,
            ...passages
              .map((p) => p.ruleRef)
              .filter((r): r is string => Boolean(r)),
          ]);
          interpretationPlan =
            turnExpansionTrail.length > 0
              ? buildPhasedInterpretationPlanFromTrail(
                  turnExpansionTrail,
                  planSeeds,
                  ruleSetNodes,
                )
              : buildFallbackInterpretationPlan(
                  planSeeds,
                  ruleSetNodes,
                  loadedGraphEdges,
                  turnExpansionTrail,
                );
          // Keep plan refs ⊆ final auditor set.
          interpretationPlan = parseAndValidateInterpretationPlan(
            JSON.stringify(interpretationPlan),
            new Set(ruleSetNodes.map((n) => n.ruleRef)),
          );
        }

        // Ambiguity vs interpretation plan (user-driven; not classify pass-through).
        {
          const ambOpen = yield* begin(
            'ambiguity',
            'classifying',
            'Checking mechanical completeness…',
          );
          try {
            if (this.runtime.isReady() && interpretationPlan.steps.length > 0) {
              const ambRaw = await collectText(
                this.runtime.generate({
                  messages: [
                    {
                      role: 'user',
                      content: buildAmbiguityVsPlanPrompt({
                        message: req.message,
                        planSteps: interpretationPlan.steps,
                        entities: {
                          cardNames: extractCardNames,
                          keywordPhrases: extractKeywordPhrases,
                        },
                        languageCode: language.code,
                      }),
                    },
                  ],
                  stream: false,
                  temperature: 0,
                  maxTokens: 256,
                  responseFormat: { type: 'json_object' },
                }),
              );
              ambiguity = rejectImpossibleCombatRoleAssumptions(
                parseAmbiguityVsPlanResult(ambRaw),
              );
            }
          } catch {
            ambiguity = ambiguityFromClassify({
              needsClarify: false,
              questions: [],
              assumptions: intent.assumptions,
            });
          }
          ambiguity = mergeGameStateIntoAmbiguity(ambiguity, turnGameState);
          const abilityLexicon =
            extractKeywordAbilityLexiconFromResearch(researchResults);
          const assumptionReconcile = reconcileAssumptionsWithGroundedKeywords(
            ambiguity.assumptions,
            {
              groundedCanonicals: englishCanonicals,
              abilityLexicon,
            },
          );
          ambiguity = {
            ...ambiguity,
            assumptions: assumptionReconcile.assumptions,
          };
          yield emit(
            endSpan(ambOpen, {
              ok: true,
              summary: ambiguity.needsClarify
                ? 'Needs clarification'
                : 'Ambiguity check passed',
              detail: {
                needsClarify: ambiguity.needsClarify,
                assumptions: ambiguity.assumptions,
                questions: ambiguity.questions,
                missingSlots: ambiguity.missingSlots ?? [],
                source: 'llm_vs_plan',
                assumptionReconcile: {
                  replaced: assumptionReconcile.replaced,
                  groundedCanonicals: englishCanonicals,
                  lexiconSize: abilityLexicon.length,
                },
                gameStateUnknownSlots:
                  turnGameState?.meta.unknownSlots.map((s) => s.id) ?? [],
              },
            }),
          );
        }

        if (ambiguity.needsClarify) {
          const questions =
            ambiguity.questions.length > 0
              ? ambiguity.questions
              : [
                  'Can you specify the missing board details for this interaction?',
                ];
          yield { type: 'status', phase: 'generating' };
          answerKind = 'clarify';
          finishCitationWarning = null;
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
                  answerKind: 'clarify',
                },
              }),
            );
          }
          yield* finish();
          return;
        }

        // Situational resolver — skip if already resolved before explanation retrieval.
        if (turnGameState && !turnResolutionTrail) {
          const resolveOpen = yield* begin(
            'game_state_resolve',
            'reasoning',
            'Resolving game-state machine…',
          );
          try {
            turnResolutionTrail = resolveSituational(turnGameState);
            if (turnResolutionTrail.outcome === 'unsupported_effect') {
              turnCoverageRegime = 'best_effort';
              answerDegraded = true;
              answerDegradedReason = 'unsupported_game_effect';
            }
            // Pin resolver citations into seeds / required checks for prompt + validation.
            const cited = turnResolutionTrail.citedRuleRefs.filter(
              (r) => r !== '500.1',
            );
            if (turnResolutionTrail.outcome === 'answered') {
              turnSeeds = uniqueRefs([...turnSeeds, ...cited]);
              turnGlossarySeeds = uniqueRefs([...turnGlossarySeeds, ...cited]);
              // Trail cites are SoT for applicable checks — do not keep catalog siblings (e.g. 704.5f).
              turnRequiredChecks = uniqueRefs(cited);
              for (const ref of cited) {
                allowedCitationRefs.add(ref);
              }
            }
            // Stage 7 — trail validation (engine result must stay authoritative).
            const trailCheck = validateResolutionTrail(
              turnGameState,
              turnResolutionTrail,
            );
            turnTrailValidationOk = trailCheck.ok;
            if (!trailCheck.ok && turnResolutionTrail.outcome === 'answered') {
              turnResolutionTrail = {
                ...turnResolutionTrail,
                outcome: 'no_resolution',
                answerSummary: `Simulation inconsistent: ${trailCheck.reasons.join('; ')}`,
              };
              turnTrailValidationOk = false;
              turnCoverageRegime = 'insufficient';
              turnExplanationCoverage = 'insufficient';
              turnCoverageCause = 'catalog_gap';
              answerDegraded = true;
              answerDegradedReason = 'citation_warning';
            }
            yield emit(
              endSpan(resolveOpen, {
                ok: turnResolutionTrail.outcome === 'answered',
                summary: `Resolve ${turnResolutionTrail.outcome}`,
                detail: {
                  outcome: turnResolutionTrail.outcome,
                  answerSummary: turnResolutionTrail.answerSummary ?? null,
                  unsupportedReason:
                    turnResolutionTrail.unsupportedReason ?? null,
                  citedRuleRefs: cited,
                  stepCount: turnResolutionTrail.steps.length,
                  steps: turnResolutionTrail.steps,
                  trailValidation: trailCheck,
                  finalObjects: compactFinalObjects(
                    turnResolutionTrail.finalState,
                  ),
                },
              }),
            );

            // Gate only when a board simulation was expected (not pure rule Q&A).
            const expectSimulation =
              turnQuestionKind === 'state_resolution' ||
              turnGameState.objects.length > 0 ||
              turnGameState.meta.questionGoal.kind === 'combat_result' ||
              turnGameState.meta.questionGoal.kind === 'sba_outcome';
            if (
              expectSimulation &&
              (turnResolutionTrail.outcome === 'insufficient_state' ||
                turnResolutionTrail.outcome === 'no_resolution')
            ) {
              const questions =
                turnGameState.meta.unknownSlots.map((s) => s.question)
                  .length > 0
                  ? turnGameState.meta.unknownSlots.map((s) => s.question)
                  : [
                      'Could you specify the creatures’ power/toughness, abilities, and who is attacking or blocking?',
                    ];
              yield { type: 'status', phase: 'generating' };
              answerKind = 'clarify';
              finishCitationWarning = null;
              const text = await localizeOrFallback(
                this.runtime,
                buildClarifyLocalizePrompt(language, questions),
                clarifyFallbackMessage(language, questions),
              );
              answerGenOpen = yield* begin(
                'llm_generate_answer',
                'generating',
                'Simulation incomplete — clarifying…',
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
                    summary: 'Clarify after incomplete simulation',
                    phase: 'done',
                    detail: {
                      resolveOutcome: turnResolutionTrail.outcome,
                      purpose: 'answer',
                      answerKind: 'clarify',
                      answerSource: 'markdown_fallback',
                    },
                  }),
                );
              }
              yield* finish();
              return;
            }
          } catch (error) {
            yield emit(
              endSpan(resolveOpen, {
                ok: false,
                summary: 'Game-state resolve failed',
                detail: {
                  error:
                    error instanceof Error
                      ? error.message
                      : 'game_state_resolve',
                },
              }),
            );
          }
        }
      }

      // WebLLM requires a single leading system message (SystemMessageOrderError).
      // Prefer graph closure as the single CR text source; drop RAG dupes.
      const closureRefKeys = new Set(
        ruleSetNodes.map((n) => n.ruleRef.toLowerCase()),
      );
      const passagesOutsideClosure = passages.filter(
        (p) =>
          !p.ruleRef || !closureRefKeys.has(p.ruleRef.toLowerCase()),
      );

      const engineAnswered =
        turnResolutionTrail?.outcome === 'answered' && turnTrailValidationOk;

      if (engineAnswered && turnResolutionTrail) {
        const finalObjects = compactFinalObjects(
          turnResolutionTrail.finalState,
        );
        turnNarrativeBundle = buildNarrativeFromTrail({
          trail: turnResolutionTrail,
          finalObjects,
        });
      } else {
        turnNarrativeBundle = null;
      }

      let pinOverflow = false;
      let omittedPinRefs: string[] = [];
      let closureText = '';
      if (ruleSetNodes.length > 0) {
        // Prefer trail pins when engine answered; avoid forcing the full catalog.
        const trailPins =
          turnResolutionTrail?.outcome === 'answered'
            ? turnResolutionTrail.citedRuleRefs.filter((r) => r !== '500.1')
            : [];
        const pinRefs = engineAnswered
          ? uniqueRefs(
              trailPins.length > 0
                ? trailPins
                : turnRequiredChecks.filter((r) => r !== '500.1'),
            )
          : uniqueRefs([...turnRequiredChecks, ...trailPins]);
        const formatted = formatClosurePassagesWithRefs(
          ruleSetNodes,
          PROMPT_CLOSURE_MAX_TOKENS,
          {
            seeds: turnGlossarySeeds.length
              ? turnGlossarySeeds
              : turnSeeds,
            reachByRef: turnReachByRef,
            pinRefs,
            hintTokens: buildHintTokenSet({
              queryText: req.message,
              englishCanonicals: turnEnglishCanonicals,
              preferredRuleRefs: turnGlossarySeeds,
            }),
          },
        );
        injectedRuleRefs = formatted.injectedRuleRefs;
        closureText = formatted.text;
        pinOverflow = formatted.pinOverflow;
        omittedPinRefs = formatted.omittedPinRefs;
        if (pinOverflow) {
          // Explanation pins dropped — never demote engine authority to undecidable.
          turnExplanationCoverage = 'insufficient';
          turnCoverageCause = 'catalog_gap';
          answerDegraded = true;
          answerDegradedReason = 'citation_warning';
          if (engineAnswered) {
            // Documentary demotion only — leave auditor/mechanical regime alone.
            turnInsufficientReason = undefined;
          } else {
            turnCoverageRegime = 'insufficient';
            turnInsufficientReason = 'pathological_state';
            turnExplanationCoverage = 'insufficient';
          }
        } else {
          turnExplanationCoverage = turnCoverageRegime;
        }
      } else if (!pinOverflow) {
        turnExplanationCoverage = turnCoverageRegime;
      }
      turnOmittedPinRefs = omittedPinRefs;

      const authoritativeChronology =
        engineAnswered && turnNarrativeBundle
          ? renderChronology(turnNarrativeBundle, language.code)
          : undefined;

      const promptCoverageRegime = engineAnswered
        ? turnExplanationCoverage
        : turnCoverageRegime;

      let systemContent = [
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
        .join('\n\n');

      // Explanation retrieval runs after engine resolve when trail exists.
      if (passagesOutsideClosure.length > 0) {
        systemContent = mergeSystemWithPassages(
          systemContent,
          passagesToSystemMessage(passagesOutsideClosure).content,
        );
      }
      if (closureText) {
        systemContent = mergeSystemWithPassages(systemContent, closureText);
      }
      if (
        turnResolutionTrail?.outcome === 'answered' &&
        turnResolutionTrail.citedRuleRefs.length > 0
      ) {
        injectedRuleRefs = uniqueRefs([
          ...injectedRuleRefs,
          ...turnResolutionTrail.citedRuleRefs.filter((r) => r !== '500.1'),
        ]);
        const trailBlock = [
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
          .join('\n');
        systemContent = mergeSystemWithPassages(systemContent, trailBlock);
      } else if (
        turnResolutionTrail &&
        turnResolutionTrail.outcome === 'unsupported_effect'
      ) {
        systemContent = mergeSystemWithPassages(
          systemContent,
          `Situational resolver could not fully simulate (${turnResolutionTrail.unsupportedReason ?? 'unsupported'}). Verdict must be Conditional; do not invent combat damage outcomes.`,
        );
      }
      if (pinOverflow && omittedPinRefs.length > 0) {
        systemContent = mergeSystemWithPassages(
          systemContent,
          engineAnswered
            ? `Explanation pin overflow (omittedPinRefs): ${omittedPinRefs.join(', ')}. Preserve the calculated outcome; mark explanation partial — do not treat this as an undecidable game state.`
            : `Pin overflow: required checks could not fit the prompt budget: ${omittedPinRefs.join(', ')}.`,
        );
      }
      if (turnHypothesisConditional && turnHypothesisOverlay) {
        systemContent = mergeSystemWithPassages(
          systemContent,
          [
            'HYPOTHESIS OVERLAY — resolution was simulated under explicit assumptions (not asserted board facts).',
            ...overlayAssumptionLines(turnHypothesisOverlay).map(
              (line) => `- ${line}`,
            ),
            'You MUST emit verdict Conditional and state these assumptions. Canonical GameState has no affirmed combat map.',
          ].join('\n'),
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
              explanationRegime: turnExplanationCoverage,
              explanationCoverage: turnExplanationCoverage,
              ...(engineAnswered
                ? {}
                : {
                    regime: turnCoverageRegime,
                    coverageRegime: turnCoverageRegime,
                  }),
              engineAnswered,
              resolutionStatus: turnResolutionTrail?.outcome ?? null,
              trailValidationOk: turnTrailValidationOk,
              insufficientReason: turnInsufficientReason ?? null,
              coverageCause: turnCoverageCause ?? null,
              questionKind: turnQuestionKind,
              scope: turnScope,
              interpretationSteps: engineAnswered
                ? 0
                : interpretationPlan.steps.length,
              interpretationPhases: engineAnswered
                ? 0
                : interpretationPlan.phases.length,
              interpretationPlan: engineAnswered
                ? []
                : interpretationPlan.phases,
              promptClosureMaxTokens: PROMPT_CLOSURE_MAX_TOKENS,
              injectedRuleRefs,
              omittedPinRefs: pinOverflow ? omittedPinRefs : [],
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

      // Skip tool-decision LLM when auditor is complete OR engine already answered
      // (mechanical SoT — no need-more-data loop before publishing chronology).
      const decisionRounds =
        auditorCoverage === 'complete' || engineAnswered ? 0 : maxRounds;

      /**
       * Single Answer path for both “no more tools” and post-tool exits.
       * engineAnswered: stream enrich (optional); chronology SoT held for fallback.
       */
      const self = this;
      const runStreamingJudgeAnswer = async function* (): AsyncGenerator<
        TurnEvent,
        | { status: 'ok' }
        | { status: 'cancelled' }
        | { status: 'budget_failed' }
        | { status: 'failed'; message: string }
      > {
        yield { type: 'status', phase: 'generating' };

        // Engine path: stream enrich tokens (think → Thinking, prose → Answer).
        // On successful enrich, omit live finalText (keep streamed bubble).
        // On fallback, finalText = think prefix + deterministic chronology.
        if (engineAnswered && turnNarrativeBundle) {
          answerGenOpen = yield* begin(
            'llm_generate_answer',
            'generating',
            'Streaming explanation…',
            { stream: true, purpose: 'answer', engineAnswered: true },
          );
          try {
            const early = buildDeterministicEnginePayload({
              bundle: turnNarrativeBundle,
              languageCode: language.code,
              hypothesisConditional: turnHypothesisConditional,
              hypothesisAssumptions: turnHypothesisOverlay
                ? overlayAssumptionLines(turnHypothesisOverlay)
                : undefined,
              assumptions: [
                ...ambiguity.assumptions,
                ...(turnGameState?.meta.assumptions ?? []),
              ],
              trailCitedRuleRefs: turnResolutionTrail?.citedRuleRefs,
              injectedRuleRefs,
              omittedPinRefs: turnOmittedPinRefs,
              scope: turnScope,
            });
            // SoT fallback held until enrich finishes — do not dump into UI yet.
            assistantMessage = early.markdown;
            doneFinalText = early.markdown;
            answerCitations = early.citations;
            answerSource = 'deterministic_narrative';
            structuredAnswerBody = early.payload.answer;
            structuredVerdict = early.payload.verdict;
            finishCitationWarning = early.citationWarning;
            if (early.citationWarning) {
              answerDegraded = true;
              answerDegradedReason =
                answerDegradedReason ?? 'citation_warning';
            }

            if (self.isCancelled(req.conversationId)) {
              const open = answerGenOpen;
              answerGenOpen = null;
              if (open) {
                yield emit(
                  endSpan(open, {
                    ok: false,
                    summary: 'Answer cancelled before enrichment',
                    phase: 'error',
                    detail: {
                      stream: true,
                      purpose: 'answer',
                      cancelled: true,
                      finalAnswerSource: 'deterministic_narrative',
                    },
                  }),
                );
              }
              return { status: 'cancelled' };
            }

            const produced = yield* enrichEngineExplanation({
              runtime: self.runtime,
              messages,
              bundle: turnNarrativeBundle,
              languageCode: language.code,
              hypothesisConditional: turnHypothesisConditional,
              hypothesisAssumptions: turnHypothesisOverlay
                ? overlayAssumptionLines(turnHypothesisOverlay)
                : undefined,
              assumptions: [
                ...ambiguity.assumptions,
                ...(turnGameState?.meta.assumptions ?? []),
              ],
              trailCitedRuleRefs: turnResolutionTrail?.citedRuleRefs,
              injectedRuleRefs,
              omittedPinRefs: turnOmittedPinRefs,
              scope: turnScope,
              coverageRegime: turnExplanationCoverage,
              insufficientReason: turnInsufficientReason,
              resolutionStatus: turnResolutionTrail?.outcome ?? null,
              trailValidationOk: turnTrailValidationOk,
              isCancelled: () => self.isCancelled(req.conversationId),
            });

            if (self.isCancelled(req.conversationId)) {
              const open = answerGenOpen;
              answerGenOpen = null;
              if (open) {
                yield emit(
                  endSpan(open, {
                    ok: false,
                    summary: 'Enrichment cancelled',
                    phase: 'error',
                    detail: {
                      stream: true,
                      purpose: 'answer',
                      cancelled: true,
                      finalAnswerSource: 'deterministic_narrative',
                    },
                  }),
                );
              }
              return { status: 'cancelled' };
            }

            assistantMessage = produced.assistantMessage;
            doneFinalText = produced.assistantMessage;
            // Successful enrich already painted the exact stream — do not
            // re-patch the bubble on done (avoids Thinking rewrite / flicker).
            applyLiveFinalText = !(
              produced.answerSource === 'llm_enrichment' && produced.integrityOk
            );
            answerCitations = produced.citations;
            answerSource = produced.answerSource;
            structuredAnswerBody = produced.payload.answer;
            structuredVerdict = produced.payload.verdict;
            answerDegraded = produced.degraded;
            answerDegradedReason = produced.degradedReason;
            finishCitationWarning = produced.citationWarning;
            turnProcessingResult = produced.processingResult;

            const open = answerGenOpen;
            answerGenOpen = null;
            if (open) {
              yield emit(
                endSpan(open, {
                  ok: true,
                  summary:
                    produced.answerSource === 'llm_enrichment'
                      ? 'Deterministic answer enriched'
                      : produced.answerSource === 'deterministic_fallback'
                        ? 'Deterministic answer kept (enrichment discarded)'
                        : 'Deterministic answer published',
                  phase: 'done',
                  detail: {
                    modelId: loadedModelId(self.runtime),
                    stream: true,
                    purpose: 'answer',
                    answerSource: produced.answerSource,
                    finalAnswerSource:
                      produced.processingResult.output.finalAnswerSource,
                    generatedChars: produced.generatedChars,
                    toolCallCount: 0,
                    finishReason: produced.finishReason,
                    explanationRegime: turnExplanationCoverage,
                    explanationCoverage: turnExplanationCoverage,
                    engineAnswered: true,
                    resolutionStatus: turnResolutionTrail?.outcome ?? null,
                    insufficientReason: turnInsufficientReason ?? null,
                    coverageCause: turnCoverageCause ?? null,
                    questionKind: turnQuestionKind,
                    scope: turnScope,
                    verdict: produced.payload.verdict,
                    answer: produced.payload.answer,
                    renderedMarkdown: produced.markdown,
                    rewritten: produced.rewritten,
                    degraded: answerDegraded,
                    degradedReason: answerDegradedReason,
                    citationWarning: produced.citationWarning,
                    processingResult: produced.processingResult,
                    integrityOk: produced.integrityOk,
                    narrativeStepCount: produced.narrativeStepCount,
                    citations: produced.citations,
                    generation: produced.processingResult.generation,
                  },
                }),
              );
            }
            return { status: 'ok' };
          } catch (err) {
            // Keep deterministic answer already shown — never fail the turn.
            const open = answerGenOpen;
            answerGenOpen = null;
            const message =
              err instanceof Error ? err.message : 'Enrichment failed';
            answerDegraded = true;
            answerDegradedReason = answerDegradedReason ?? 'parse_failure';
            if (open) {
              yield emit(
                endSpan(open, {
                  ok: true,
                  summary: 'Deterministic answer kept (enrichment error)',
                  phase: 'done',
                  detail: {
                    stream: true,
                    purpose: 'answer',
                    engineAnswered: true,
                    finalAnswerSource: 'deterministic_fallback',
                    error: message,
                    renderedMarkdown: assistantMessage,
                  },
                }),
              );
            }
            return { status: 'ok' };
          }
        }

        answerGenOpen = yield* begin(
          'llm_generate_answer',
          'generating',
          'Streaming judge answer…',
          { stream: true, purpose: 'answer' },
        );
        try {
          const produced = yield* streamJudgeMarkdownAnswer({
            runtime: self.runtime,
            messages,
            queryText: req.message,
            englishCanonicals: turnEnglishCanonicals,
            glossarySeeds: turnGlossarySeeds,
            seeds: turnSeeds,
            ruleSetNodes: turnRuleSetNodes,
            reachByRef: turnReachByRef,
            requiredChecks: turnRequiredChecks,
            allowedCitationRefs,
            scope: turnScope,
            coverageRegime: turnCoverageRegime,
            insufficientReason: turnInsufficientReason,
            engineAnswered: false,
            hypothesisConditional: turnHypothesisConditional,
            hypothesisAssumptions: turnHypothesisOverlay
              ? overlayAssumptionLines(turnHypothesisOverlay)
              : undefined,
            narrativeBundle: null,
            languageCode: language.code,
            injectedRuleRefs,
            omittedPinRefs: turnOmittedPinRefs,
            trailCitedRuleRefs: turnResolutionTrail?.citedRuleRefs,
            resolutionStatus: turnResolutionTrail?.outcome ?? null,
            trailValidationOk: turnTrailValidationOk,
            isCancelled: () => self.isCancelled(req.conversationId),
          });
          if (self.isCancelled(req.conversationId)) {
            const open = answerGenOpen;
            answerGenOpen = null;
            if (open) {
              yield emit(
                endSpan(open, {
                  ok: false,
                  summary: 'LLM answer cancelled',
                  phase: 'error',
                  detail: {
                    stream: true,
                    purpose: 'answer',
                    cancelled: true,
                  },
                }),
              );
            }
            return { status: 'cancelled' };
          }

          assistantMessage = produced.assistantMessage;
          doneFinalText = produced.assistantMessage;
          answerCitations = produced.citations;
          answerSource = produced.answerSource;
          structuredAnswerBody = produced.payload.answer;
          structuredVerdict = produced.payload.verdict;
          answerDegraded = produced.degraded;
          answerDegradedReason = produced.degradedReason;
          turnCoverageRegime = produced.coverageRegime;
          turnExplanationCoverage = produced.coverageRegime;
          turnInsufficientReason =
            produced.insufficientReason ?? turnInsufficientReason;
          finishCitationWarning = produced.citationWarning;
          turnProcessingResult = produced.processingResult;

          const truncated = produced.finishReason === 'length';
          const usefulAnswer =
            produced.answerSource !== 'markdown_fallback' &&
            produced.payload.answer.trim().length > 0;
          const budgetFatal = truncated && !usefulAnswer;
          if (truncated && usefulAnswer) {
            answerDegraded = true;
            answerDegradedReason =
              answerDegradedReason ?? 'generation_truncated';
          }

          const open = answerGenOpen;
          answerGenOpen = null;
          if (open) {
            yield emit(
              endSpan(open, {
                ok: !budgetFatal,
                summary: budgetFatal
                  ? 'Generation budget exceeded (finishReason=length)'
                  : truncated
                    ? 'Streamed Markdown answer finished (truncated)'
                    : 'Streamed Markdown answer finished',
                phase: budgetFatal ? 'error' : 'done',
                detail: {
                  modelId: loadedModelId(self.runtime),
                  stream: true,
                  purpose: 'answer',
                  answerSource: produced.answerSource,
                  finalAnswerSource:
                    produced.processingResult?.output.finalAnswerSource ??
                    produced.answerSource,
                  generatedChars: produced.generatedChars,
                  toolCallCount: 0,
                  finishReason: produced.finishReason,
                  regime: turnCoverageRegime,
                  coverageRegime: turnCoverageRegime,
                  explanationRegime: turnExplanationCoverage,
                  explanationCoverage: turnExplanationCoverage,
                  engineAnswered: false,
                  resolutionStatus: turnResolutionTrail?.outcome ?? null,
                  insufficientReason: turnInsufficientReason ?? null,
                  coverageCause: turnCoverageCause ?? null,
                  questionKind: turnQuestionKind,
                  scope: turnScope,
                  verdict: produced.payload.verdict,
                  answer: produced.payload.answer,
                  renderedMarkdown: produced.markdown,
                  rewritten: produced.rewritten,
                  degraded: answerDegraded,
                  degradedReason: answerDegradedReason,
                  citationWarning: produced.citationWarning,
                  processingResult: produced.processingResult,
                  integrityOk: produced.integrityOk,
                  narrativeStepCount: produced.narrativeStepCount,
                  citations: produced.citations,
                  generation: produced.processingResult?.generation,
                  ...(truncated
                    ? {
                        code: 'prompt_generation_budget',
                        systemChars: systemPromptChars,
                        injectedRuleCount: injectedRuleRefs.length,
                        injectedRuleRefs,
                        answerChars: assistantMessage.length,
                      }
                    : {}),
                },
              }),
            );
          }
          if (budgetFatal) {
            return { status: 'budget_failed' };
          }
          return { status: 'ok' };
        } catch (err) {
          const open = answerGenOpen;
          answerGenOpen = null;
          const message =
            err instanceof Error ? err.message : 'Structured answer failed';
          if (open) {
            yield emit(
              endSpan(open, {
                ok: false,
                summary: message,
                phase: 'error',
                detail: {
                  stream: true,
                  purpose: 'answer',
                  error: message,
                },
              }),
            );
          }
          return { status: 'failed', message };
        }
      };

      for (let round = 0; round < decisionRounds; round += 1) {
        if (this.isCancelled(req.conversationId)) {
          yield* finish(true);
          return;
        }

        // Non-stream generate: model decides whether more tool data is needed
        // (WebLLM tool_calls only reliable with stream:false). Cap tokens hard.
        const llmOpen = yield* begin(
          'llm_decision_reasoning',
          'tooling',
          `Deciding if more data is needed (round ${round + 1})…`,
          {
            round: round + 1,
            stream: false,
            purpose: 'need_more_data',
            toolsPassed: tools.map((t) => t.name),
            auditorCoverage,
          },
        );
        const events = await collectGenerate(
          this.runtime.generate({
            messages,
            tools,
            stream: false,
            maxTokens: DECISION_REASONING_MAX_TOKENS,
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
              regime: turnCoverageRegime,
              scope: turnScope,
              finishReason,
            },
          }),
        );

        if (calls.length === 0) {
          const answerResult = yield* runStreamingJudgeAnswer();
          if (answerResult.status === 'cancelled') {
            yield* finish(true);
            return;
          }
          if (answerResult.status === 'budget_failed') {
            yield* finish(false, {
              code: 'prompt_generation_budget',
              message:
                'The local model hit the generation length limit before finishing a grounded answer. Try a shorter question or reduce prompt size.',
            });
            return;
          }
          if (answerResult.status === 'failed') {
            yield* finish(false, {
              code: 'answer_parse_failed',
              message: answerResult.message,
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

      {
        const answerResult = yield* runStreamingJudgeAnswer();
        if (answerResult.status === 'cancelled') {
          yield* finish(true);
          return;
        }
        if (answerResult.status === 'budget_failed') {
          yield* finish(false, {
            code: 'prompt_generation_budget',
            message:
              'The local model hit the generation length limit before finishing a grounded answer. Try a shorter question or reduce prompt size.',
          });
          return;
        }
        if (answerResult.status === 'failed') {
          yield* finish(false, {
            code: 'answer_parse_failed',
            message: answerResult.message,
          });
          return;
        }
        yield* finish();
      }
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

/** Collect Scryfall-like card objects from research tool payloads. */
function extractScryfallCardsFromResearch(
  results: {
    name: string;
    ok: boolean;
    result?: unknown;
  }[],
): ScryfallCardLike[] {
  const out: ScryfallCardLike[] = [];
  const cardTools = new Set([
    'get_card_by_name',
    'get_card',
    'search_cards',
  ]);
  for (const r of results) {
    if (!r.ok || !cardTools.has(r.name) || r.result == null) {
      continue;
    }
    const payload = r.result;
    if (Array.isArray(payload)) {
      for (const item of payload) {
        if (item && typeof item === 'object') {
          out.push(item as ScryfallCardLike);
        }
      }
      continue;
    }
    if (typeof payload === 'object') {
      const obj = payload as Record<string, unknown>;
      if (Array.isArray(obj['data'])) {
        for (const item of obj['data']) {
          if (item && typeof item === 'object') {
            out.push(item as ScryfallCardLike);
          }
        }
      } else if (typeof obj['name'] === 'string' || typeof obj['id'] === 'string') {
        out.push(obj as ScryfallCardLike);
      } else if (obj['card'] && typeof obj['card'] === 'object') {
        out.push(obj['card'] as ScryfallCardLike);
      }
    }
  }
  return out;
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

async function collectTextWithMeta(
  iterable: AsyncIterable<GenerateEvent>,
): Promise<{ text: string; finishReason: string | null }> {
  const parts: string[] = [];
  let finishReason: string | null = null;
  for await (const event of iterable) {
    if (event.type === 'token') {
      parts.push(event.text);
    }
    if (event.type === 'done') {
      finishReason = event.finishReason ?? null;
    }
  }
  return { text: parts.join('').trim(), finishReason };
}
