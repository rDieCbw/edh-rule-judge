import { TestBed } from '@angular/core/testing';

import { TOOL_REGISTRY } from '../mcp';
import { ToolRegistryService } from '../mcp/tool-registry.service';
import { ToolDiscoveryService } from '../mcp/tool-discovery.service';
import { ToolExecutorService } from '../mcp/tool-executor.service';
import { LOCAL_RAG_ENGINE } from '../rag';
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
      cardNames: ['iniciativa'],
      keywordPhrases: ['deathtouch'],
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
        text: '## Verdict\nConfirmed\n## Answer\nFirst strike damages first.\n',
      };
      yield { type: 'done' };
    });
    generatePlans.push(async function* () {
      yield {
        type: 'token',
        text: JSON.stringify({ citations: ['CR 702.7'] }),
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

    const ragSpan = events.find(
      (e): e is Extract<TurnEvent, { type: 'trace' }> =>
        e.type === 'trace' && e.span.name === 'rag_retrieve',
    );
    expect(ragSpan?.span.detail?.['ruleIds']).toEqual(
      expect.arrayContaining(['702.7', '702.2']),
    );
    expect(ragSpan?.span.detail?.['englishCanonicals']).toEqual(
      expect.arrayContaining(['first strike', 'deathtouch']),
    );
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
