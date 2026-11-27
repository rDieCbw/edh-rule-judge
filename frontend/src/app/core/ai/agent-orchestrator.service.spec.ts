import { TestBed } from '@angular/core/testing';

import { TOOL_REGISTRY } from '../mcp';
import { ToolRegistryService } from '../mcp/tool-registry.service';
import { ToolDiscoveryService } from '../mcp/tool-discovery.service';
import { ToolExecutorService } from '../mcp/tool-executor.service';
import { LOCAL_RAG_ENGINE, RulesGraphService } from '../rag';
import { INDEXED_DB, InMemoryChatStore } from '../storage';
import { AgentOrchestratorService } from './agent-orchestrator.service';
import type {
  GenerateEvent,
  IntentResult,
  IntentRouterPort,
  LocalAiRuntimePort,
  TurnEvent,
} from './contracts';
import { EntityExtractService } from './entity-extract.service';
import { INTENT_ROUTER, LOCAL_AI_RUNTIME } from './tokens';

function judgeIntent(overrides: Partial<IntentResult> = {}): IntentResult {
  return {
    domain: 'judge',
    confidence: 0.9,
    corpusId: 'comprehensive_rules',
    language: { code: 'pt', displayName: 'Portuguese', confidence: 0.9 },
    needsClarify: false,
    questions: [],
    assumptions: [],
    ...overrides,
  };
}

describe('AgentOrchestratorService (judge)', () => {
  let orchestrator: AgentOrchestratorService;
  let generatePlans: Array<() => AsyncIterable<GenerateEvent>>;
  let retrieveCalls: number;
  let lastRetrieveArgs: {
    text: string;
    ruleIds?: string[];
  } | null;
  let classifyResult: IntentResult;
  let lastGenerateTools: string[] | undefined;
  let researchExecuteOrder: string[];
  let extractPayload: {
    cardNames: string[];
    keywordPhrases: string[];
    abilityPhrases: string[];
    needsClarify: boolean;
    questions: string[];
    researchCalls: { name: string; args: Record<string, unknown> }[];
  };

  beforeEach(() => {
    generatePlans = [];
    retrieveCalls = 0;
    lastRetrieveArgs = null;
    lastGenerateTools = undefined;
    researchExecuteOrder = [];
    classifyResult = judgeIntent();
    extractPayload = {
      cardNames: ['Bicho com iniciativa', 'Bicho com deathtouch'],
      keywordPhrases: ['iniciativa', 'deathtouch'],
      abilityPhrases: [],
      needsClarify: false,
      questions: [],
      researchCalls: [
        {
          name: 'lookup_glossary',
          args: { term: 'deathtouch', language: 'pt' },
        },
        {
          name: 'lookup_glossary',
          args: { term: 'iniciativa', language: 'pt' },
        },
      ],
    };

    const runtime: LocalAiRuntimePort = {
      isReady: () => true,
      generate: async function* (req) {
        if (req.tools?.length) {
          lastGenerateTools = req.tools.map((t) => t.name);
        }
        const next = generatePlans.shift();
        if (!next) {
          yield { type: 'token', text: 'fallback' };
          yield { type: 'done' };
          return;
        }
        yield* next();
      },
    };

    TestBed.configureTestingModule({
      providers: [
        AgentOrchestratorService,
        ToolRegistryService,
        {
          provide: INTENT_ROUTER,
          useValue: {
            classify: async () => classifyResult,
          } satisfies IntentRouterPort,
        },
        {
          provide: EntityExtractService,
          useValue: {
            extract: async () => extractPayload,
          },
        },
        { provide: TOOL_REGISTRY, useExisting: ToolRegistryService },
        { provide: LOCAL_AI_RUNTIME, useValue: runtime },
        {
          provide: ToolDiscoveryService,
          useValue: { ensureRemoteTools: async () => undefined },
        },
        {
          provide: ToolExecutorService,
          useValue: {
            execute: async (name: string, args: Record<string, unknown>) => {
              researchExecuteOrder.push(
                `${name}:${String(args['term'] ?? args['fuzzy'] ?? '')}`,
              );
              if (name === 'lookup_glossary') {
                const term = String(args['term'] ?? '').toLowerCase();
                const found =
                  term === 'iniciativa' || term === 'deathtouch';
                const ruleId = term === 'iniciativa' ? '702.7' : '702.2';
                const canonical =
                  term === 'iniciativa' ? 'first strike' : term;
                return {
                  ok: true,
                  structuredContent: {
                    found,
                    languageHint: 'pt',
                    entry: found
                      ? {
                          englishCanonical: canonical,
                          locales: {
                            en: {
                              term: canonical,
                              definition: '',
                              rule_id: ruleId,
                            },
                            pt: {
                              term,
                              definition: '',
                              rule_id: ruleId,
                            },
                          },
                        }
                      : null,
                  },
                };
              }
              return {
                ok: true,
                structuredContent: { tool: name, args },
              };
            },
          },
        },
        {
          provide: LOCAL_RAG_ENGINE,
          useValue: {
            indexStatus: async () => ({
              ready: true,
              version: 'test',
              chunkCount: 1,
            }),
            retrieve: async (query: {
              text: string;
              ruleIds?: string[];
            }) => {
              retrieveCalls += 1;
              lastRetrieveArgs = {
                text: query.text,
                ruleIds: query.ruleIds,
              };
              return [
                {
                  id: '702.7',
                  ruleRef: '702.7',
                  text: '702.7. First strike.',
                  score: 1,
                },
              ];
            },
            ensureIndex: async () => ({ ready: true, version: 'test' }),
          },
        },
        {
          provide: RulesGraphService,
          useValue: {
            ensureLoaded: async () => ({
              crVersion: 'test',
              byKeyword: {},
              nodes: [
                {
                  ruleRef: '702.7',
                  text: 'First strike.',
                  parentRef: null,
                  subrules: ['702.7b'],
                  references: ['510.4'],
                  overrides: [],
                  layer: null,
                },
                {
                  ruleRef: '702.7b',
                  text: 'First strike damage step.',
                  parentRef: '702.7',
                  subrules: [],
                  references: ['704.5'],
                  overrides: [],
                  layer: null,
                },
                {
                  ruleRef: '702.2',
                  text: 'Deathtouch.',
                  parentRef: null,
                  subrules: [],
                  references: [],
                  overrides: [],
                  layer: null,
                },
                {
                  ruleRef: '510.4',
                  text: 'Combat damage step.',
                  parentRef: null,
                  subrules: [],
                  references: [],
                  overrides: [],
                  layer: null,
                },
                {
                  ruleRef: '704.5',
                  text: 'State-based actions.',
                  parentRef: null,
                  subrules: [],
                  references: [],
                  overrides: [],
                  layer: null,
                },
              ],
              edges: [
                { from: '702.7', to: '702.7b', type: 'PART_OF' },
                { from: '702.7', to: '510.4', type: 'REFERENCES' },
                { from: '702.7b', to: '704.5', type: 'REFERENCES' },
              ],
            }),
            peek: () => null,
            clear: () => undefined,
          },
        },
        { provide: INDEXED_DB, useClass: InMemoryChatStore },
      ],
    });

    const registry = TestBed.inject(ToolRegistryService);
    registry.syncFromMcp([
      {
        name: 'lookup_glossary',
        description: 'glossary',
        domains: ['judge'],
        source: 'remote',
        inputSchema: {
          type: 'object',
          additionalProperties: false,
          required: ['term'],
          properties: {
            term: { type: 'string' },
            language: { type: 'string' },
          },
        },
      },
      {
        name: 'get_card_by_name',
        description: 'named',
        domains: ['judge'],
        source: 'remote',
        inputSchema: {
          type: 'object',
          additionalProperties: false,
          properties: {
            exact: { type: 'string' },
            fuzzy: { type: 'string' },
          },
        },
      },
    ]);

    orchestrator = TestBed.inject(AgentOrchestratorService);
  });

  it('runs glossary first and skips card lookup when glossary hits misrouted cardName', async () => {
    generatePlans.push(async function* () {
      yield {
        type: 'token',
        text: JSON.stringify({
          steps: [
            { label: 'Check first strike', ruleRefs: ['702.7b'] },
            { label: 'Apply deathtouch', ruleRefs: ['702.2'] },
          ],
        }),
      };
      yield { type: 'done' };
    });
    // Tool-round probe (stream:false + tools) — no tool_calls, no text.
    generatePlans.push(async function* () {
      yield { type: 'done' };
    });
    // User-visible answer stream (stream:true).
    generatePlans.push(async function* () {
      yield {
        type: 'token',
        text: '## Verdict\nConfirmed\n## Answer\nFirst strike damages first.\n',
      };
      yield { type: 'done' };
    });
    generatePlans.push(async function* () {
      yield {
        type: 'token',
        text: JSON.stringify({
          citations: ['CR 702.7b', 'CR 702.2', 'CR 510.4', 'CR 704.5'],
        }),
      };
      yield { type: 'done' };
    });

    const events: TurnEvent[] = [];
    for await (const event of orchestrator.submitTurn({
      conversationId: 'c1',
      message:
        'Estou atacando com um bicho com iniciativa e deathtouch no bloqueador.',
    })) {
      events.push(event);
    }

    expect(researchExecuteOrder).toEqual([
      'lookup_glossary:deathtouch',
      'lookup_glossary:iniciativa',
    ]);
    expect(
      researchExecuteOrder.some((e) => e.startsWith('get_card_by_name')),
    ).toBe(false);
    expect(retrieveCalls).toBe(1);
    expect(lastRetrieveArgs?.ruleIds).toEqual(
      expect.arrayContaining(['702.7', '702.2']),
    );
    expect(lastRetrieveArgs?.text).toContain('first strike');
    expect(lastRetrieveArgs?.text).toContain('deathtouch');
    expect(lastRetrieveArgs?.text).not.toContain('keyword:');

    const researchSpans = events.filter(
      (e): e is Extract<TurnEvent, { type: 'trace' }> =>
        e.type === 'trace' &&
        e.span.name === 'tool_call' &&
        e.span.detail?.['stage'] === 'research',
    );
    expect(researchSpans.every((e) => e.span.detail?.['phase'] === 'glossary')).toBe(
      true,
    );

    const resolveSpan = events.find(
      (e): e is Extract<TurnEvent, { type: 'trace' }> =>
        e.type === 'trace' &&
        e.span.name === 'entity_resolution' &&
        e.span.status === 'completed',
    );
    expect(resolveSpan).toBeTruthy();

    const ragSpan = events.find(
      (e): e is Extract<TurnEvent, { type: 'trace' }> =>
        e.type === 'trace' &&
        e.span.name === 'rag_retrieve' &&
        e.span.status === 'completed',
    );
    expect(ragSpan?.span.detail?.['ruleIds']).toEqual(
      expect.arrayContaining(['702.7', '702.2']),
    );
    expect(ragSpan?.span.detail?.['englishCanonicals']).toEqual(
      expect.arrayContaining(['first strike', 'deathtouch']),
    );

    const graphSpan = events.find(
      (e): e is Extract<TurnEvent, { type: 'trace' }> =>
        e.type === 'trace' &&
        e.span.name === 'graph_expand' &&
        e.span.status === 'completed',
    );
    expect(graphSpan?.span.detail?.['budgetHit']).toBe(false);
    expect(graphSpan?.span.detail?.['outcome']).toBe('success');
    expect(graphSpan?.span.detail?.['crVersion']).toBe('test');
    expect(graphSpan?.span.detail?.['ruleRefs']).toEqual(
      expect.arrayContaining(['702.7', '702.7b', '510.4', '704.5', '702.2']),
    );

    const auditorSpan = events.find(
      (e): e is Extract<TurnEvent, { type: 'trace' }> =>
        e.type === 'trace' &&
        e.span.name === 'auditor' &&
        e.span.status === 'completed',
    );
    expect(auditorSpan?.span.detail?.['coverage']).toBe('complete');
    expect(auditorSpan?.span.ok).toBe(true);
    expect(auditorSpan?.span.detail?.['regime']).toBe('local');

    const systemSpan = events.find(
      (e): e is Extract<TurnEvent, { type: 'trace' }> =>
        e.type === 'trace' &&
        e.span.name === 'system_prompt' &&
        e.span.status === 'completed',
    );
    expect(systemSpan?.span.detail?.['regime']).toBe('local');
    expect(
      (systemSpan?.span.detail?.['interpretationSteps'] as number) ?? 0,
    ).toBeGreaterThanOrEqual(1);

    const intentTraces = events.filter(
      (e): e is Extract<TurnEvent, { type: 'trace' }> =>
        e.type === 'trace' && e.span.name === 'intent',
    );
    expect(intentTraces.some((e) => e.span.status === 'running')).toBe(true);
    const intentSpan = intentTraces.find((e) => e.span.status === 'completed');
    expect(typeof intentSpan?.span.latencyMs).toBe('number');
    expect(intentSpan?.span.detail?.['source']).toBe('llm');
    const intentRunIdx = events.findIndex(
      (e) =>
        e.type === 'trace' &&
        e.span.name === 'intent' &&
        e.span.status === 'running',
    );
    const intentDoneIdx = events.findIndex(
      (e) =>
        e.type === 'trace' &&
        e.span.name === 'intent' &&
        e.span.status === 'completed',
    );
    expect(intentRunIdx).toBeGreaterThanOrEqual(0);
    expect(intentDoneIdx).toBeGreaterThan(intentRunIdx);

    const languageSpan = events.find(
      (e): e is Extract<TurnEvent, { type: 'trace' }> =>
        e.type === 'trace' &&
        e.span.name === 'language' &&
        e.span.status === 'completed',
    );
    expect(languageSpan?.span.detail?.['source']).toBe('post_classify');

    const ambiguitySpan = events.find(
      (e): e is Extract<TurnEvent, { type: 'trace' }> =>
        e.type === 'trace' &&
        e.span.name === 'ambiguity' &&
        e.span.status === 'completed',
    );
    expect(ambiguitySpan?.span.detail?.['source']).toBe('post_classify');

    const toolDecisionSpan = events.find(
      (e): e is Extract<TurnEvent, { type: 'trace' }> =>
        e.type === 'trace' &&
        e.span.name === 'llm_decision_reasoning' &&
        e.span.status === 'completed' &&
        e.span.detail?.['purpose'] === 'need_more_data',
    );
    expect(toolDecisionSpan?.span.detail?.['regime']).toBe('local');
    expect(typeof toolDecisionSpan?.span.latencyMs).toBe('number');

    const answerTraces = events.filter(
      (e): e is Extract<TurnEvent, { type: 'trace' }> =>
        e.type === 'trace' && e.span.name === 'llm_generate_answer',
    );
    expect(answerTraces.some((e) => e.span.status === 'running')).toBe(true);
    const answerCompleted = answerTraces.filter(
      (e) => e.span.status === 'completed',
    );
    expect(answerCompleted.length).toBeGreaterThanOrEqual(1);
    const answerSpan = answerCompleted[answerCompleted.length - 1];
    expect(answerSpan?.span.detail?.['purpose']).toBe('answer');
    expect(typeof answerSpan?.span.latencyMs).toBe('number');
    expect(answerSpan?.span.detail?.['regime']).toBe('local');
    expect(answerSpan?.span.detail?.['citations']).toEqual(
      expect.arrayContaining(['CR 702.7b', 'CR 702.2', 'CR 510.4']),
    );
    expect(answerSpan?.span.detail?.['citations']).toEqual(
      expect.arrayContaining(['CR 704.5']),
    );

    const firstAnswerRunningIdx = events.findIndex(
      (e) =>
        e.type === 'trace' &&
        e.span.name === 'llm_generate_answer' &&
        e.span.status === 'running',
    );
    const firstAnswerCompletedIdx = events.findIndex(
      (e) =>
        e.type === 'trace' &&
        e.span.name === 'llm_generate_answer' &&
        e.span.status === 'completed',
    );
    expect(firstAnswerRunningIdx).toBeGreaterThanOrEqual(0);
    expect(firstAnswerCompletedIdx).toBeGreaterThan(firstAnswerRunningIdx);
    expect(answerTraces[0]?.span.phase).toBe('generating');
  });

  it('calls get_card_by_name after glossary miss for localized cardName', async () => {
    extractPayload = {
      cardNames: ['Raio Relâmpago'],
      keywordPhrases: [],
      abilityPhrases: [],
      needsClarify: false,
      questions: [],
      researchCalls: [
        {
          name: 'lookup_glossary',
          args: { term: 'Raio Relâmpago', language: 'pt' },
        },
      ],
    };

    generatePlans.push(async function* () {
      yield {
        type: 'token',
        text: JSON.stringify({ steps: [] }),
      };
      yield { type: 'done' };
    });
    generatePlans.push(async function* () {
      yield { type: 'done' };
    });
    generatePlans.push(async function* () {
      yield { type: 'token', text: '## Answer\nok\n' };
      yield { type: 'done' };
    });
    generatePlans.push(async function* () {
      yield {
        type: 'token',
        text: JSON.stringify({ citations: [] }),
      };
      yield { type: 'done' };
    });

    for await (const _event of orchestrator.submitTurn({
      conversationId: 'c2',
      message: 'O que faz Raio Relâmpago?',
    })) {
      // drain
    }

    expect(researchExecuteOrder).toEqual([
      'lookup_glossary:Raio Relâmpago',
      'get_card_by_name:Raio Relâmpago',
    ]);
  });

  it('keeps regime local with budget_pruned when expand hits budget', async () => {
    const graph = TestBed.inject(RulesGraphService) as {
      ensureLoaded: () => Promise<unknown>;
    };
    // Fan-out from one seed exceeds maxRules=40 within depth 1.
    const many = Array.from({ length: 50 }, (_, i) => `801.${i}`);
    graph.ensureLoaded = async () => ({
      crVersion: 'test',
      byKeyword: {},
      nodes: [
        {
          ruleRef: '801.0',
          text: 'seed hub',
          parentRef: null,
          subrules: [],
          references: many.slice(1),
          overrides: [],
          layer: null,
          nodeKind: 'rule',
        },
        ...many.slice(1).map((ruleRef) => ({
          ruleRef,
          text: `node ${ruleRef}`,
          parentRef: null,
          subrules: [],
          references: [] as string[],
          overrides: [],
          layer: null,
          nodeKind: 'rule' as const,
        })),
      ],
      edges: many.slice(1).map((to) => ({
        from: '801.0',
        to,
        type: 'REFERENCES' as const,
        granularity: 'rule' as const,
      })),
    });

    extractPayload = {
      cardNames: [],
      keywordPhrases: ['hub'],
      abilityPhrases: [],
      needsClarify: false,
      questions: [],
      researchCalls: [
        { name: 'lookup_glossary', args: { term: 'hub', language: 'en' } },
      ],
    };

    const executor = TestBed.inject(ToolExecutorService) as {
      execute: (
        name: string,
        args: Record<string, unknown>,
      ) => Promise<{ ok: boolean; structuredContent?: unknown }>;
    };
    executor.execute = async (name, args) => {
      if (name === 'lookup_glossary') {
        researchExecuteOrder.push(`lookup_glossary:${String(args['term'])}`);
        return {
          ok: true,
          structuredContent: {
            found: true,
            entry: {
              englishCanonical: 'hub',
              locales: {
                en: { term: 'hub', definition: '', rule_id: '801.0' },
              },
            },
          },
        };
      }
      return { ok: true, structuredContent: {} };
    };

    const rag = TestBed.inject(LOCAL_RAG_ENGINE) as unknown as {
      retrieve: () => Promise<unknown>;
    };
    rag.retrieve = async () => {
      retrieveCalls += 1;
      return [{ id: '801.0', ruleRef: '801.0', text: 'seed', score: 1 }];
    };

    generatePlans.push(async function* () {
      yield { type: 'token', text: JSON.stringify({ steps: [] }) };
      yield { type: 'done' };
    });
    generatePlans.push(async function* () {
      yield { type: 'done' };
    });
    generatePlans.push(async function* () {
      yield {
        type: 'token',
        text: '## Verdict\nConfirmed\n## Answer\nLocal after prune.\n',
      };
      yield { type: 'done' };
    });
    generatePlans.push(async function* () {
      yield { type: 'token', text: JSON.stringify({ citations: [] }) };
      yield { type: 'done' };
    });

    const events: TurnEvent[] = [];
    for await (const event of orchestrator.submitTurn({
      conversationId: 'c-budget',
      message: 'Wide but local keyword hub?',
    })) {
      events.push(event);
    }

    const graphSpan = events.find(
      (e): e is Extract<TurnEvent, { type: 'trace' }> =>
        e.type === 'trace' &&
        e.span.name === 'graph_expand' &&
        e.span.status === 'completed',
    );
    expect(graphSpan?.span.detail?.['budgetHit']).toBe(true);
    expect(graphSpan?.span.detail?.['pruned']).toBe(true);
    expect(graphSpan?.span.ok).toBe(true);
    expect(graphSpan?.span.detail?.['outcome']).toBe('budget_pruned');

    const auditorSpan = events.find(
      (e): e is Extract<TurnEvent, { type: 'trace' }> =>
        e.type === 'trace' &&
        e.span.name === 'auditor' &&
        e.span.status === 'completed',
    );
    expect(auditorSpan?.span.detail?.['coverage']).toBe('complete');
    expect(auditorSpan?.span.detail?.['reason']).toBe('budget_pruned');
    expect(auditorSpan?.span.detail?.['regime']).toBe('local');
    expect(auditorSpan?.span.ok).toBe(true);

    const llmSpan = events.find(
      (e): e is Extract<TurnEvent, { type: 'trace' }> =>
        e.type === 'trace' && e.span.name === 'llm_decision_reasoning' &&
        e.span.status === 'completed',
    );
    expect(llmSpan?.span.detail?.['regime']).toBe('local');
  });

  it('marks regime global for complexity class 706+613', async () => {
    const graph = TestBed.inject(RulesGraphService) as {
      ensureLoaded: () => Promise<unknown>;
    };
    graph.ensureLoaded = async () => ({
      crVersion: 'test',
      byKeyword: {},
      nodes: [
        {
          ruleRef: '706.2',
          text: 'Copying objects.',
          parentRef: null,
          subrules: [],
          references: [],
          overrides: [],
          layer: null,
        },
        {
          ruleRef: '613.1',
          text: 'Layer system.',
          parentRef: null,
          subrules: [],
          references: [],
          overrides: [],
          layer: '613',
        },
      ],
      edges: [],
    });

    extractPayload = {
      cardNames: [],
      keywordPhrases: ['copy', 'layers'],
      abilityPhrases: [],
      needsClarify: false,
      questions: [],
      researchCalls: [
        { name: 'lookup_glossary', args: { term: 'copy', language: 'en' } },
        { name: 'lookup_glossary', args: { term: 'layers', language: 'en' } },
      ],
    };

    const executor = TestBed.inject(ToolExecutorService) as {
      execute: (
        name: string,
        args: Record<string, unknown>,
      ) => Promise<{ ok: boolean; structuredContent?: unknown }>;
    };
    executor.execute = async (name, args) => {
      if (name === 'lookup_glossary') {
        const term = String(args['term'] ?? '');
        researchExecuteOrder.push(`lookup_glossary:${term}`);
        const ruleId = term === 'copy' ? '706.2' : '613.1';
        return {
          ok: true,
          structuredContent: {
            found: true,
            entry: {
              englishCanonical: term,
              locales: {
                en: { term, definition: '', rule_id: ruleId },
              },
            },
          },
        };
      }
      return { ok: true, structuredContent: {} };
    };

    const rag = TestBed.inject(LOCAL_RAG_ENGINE) as unknown as {
      retrieve: () => Promise<unknown>;
    };
    rag.retrieve = async () => {
      retrieveCalls += 1;
      return [
        { id: '706.2', ruleRef: '706.2', text: 'copy', score: 1 },
        { id: '613.1', ruleRef: '613.1', text: 'layers', score: 1 },
      ];
    };

    generatePlans.push(async function* () {
      yield { type: 'token', text: JSON.stringify({ steps: [] }) };
      yield { type: 'done' };
    });
    generatePlans.push(async function* () {
      yield { type: 'done' };
    });
    generatePlans.push(async function* () {
      yield {
        type: 'token',
        text: '## Verdict\nConditional\n## Limites da resposta\nUndecidable interaction.\n',
      };
      yield { type: 'done' };
    });
    generatePlans.push(async function* () {
      yield { type: 'token', text: JSON.stringify({ citations: [] }) };
      yield { type: 'done' };
    });

    const events: TurnEvent[] = [];
    for await (const event of orchestrator.submitTurn({
      conversationId: 'c-global',
      message: 'Copy effects interacting with continuous layers?',
    })) {
      events.push(event);
    }

    const auditorSpan = events.find(
      (e): e is Extract<TurnEvent, { type: 'trace' }> =>
        e.type === 'trace' &&
        e.span.name === 'auditor' &&
        e.span.status === 'completed',
    );
    expect(auditorSpan?.span.detail?.['coverage']).toBe('undecidable');
    expect(auditorSpan?.span.detail?.['reason']).toBe('complexity_class');
    expect(auditorSpan?.span.detail?.['regime']).toBe('global');
    expect(auditorSpan?.span.ok).toBe(true);

    const llmSpan = events.find(
      (e): e is Extract<TurnEvent, { type: 'trace' }> =>
        e.type === 'trace' && e.span.name === 'llm_decision_reasoning' &&
        e.span.status === 'completed',
    );
    expect(llmSpan?.span.detail?.['regime']).toBe('global');
  });

  it('localizes clarify via classify without research', async () => {
    classifyResult = judgeIntent({
      needsClarify: true,
      questions: ['What is the exact card name?'],
      corpusId: null,
    });

    generatePlans.push(async function* () {
      yield { type: 'token', text: '1. Qual é o nome exato?' };
      yield { type: 'done' };
    });

    const events = [];
    for await (const event of orchestrator.submitTurn({
      conversationId: 'c3',
      message: 'Tô com o bicho na pilha',
    })) {
      events.push(event);
    }

    expect(retrieveCalls).toBe(0);
    expect(researchExecuteOrder).toEqual([]);
    expect(
      events.some((e) => e.type === 'token' && e.text.includes('nome exato')),
    ).toBe(true);
  });
});
