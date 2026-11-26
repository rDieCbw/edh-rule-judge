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
  LocalAiRuntimePort,
  TurnEvent,
} from './contracts';
import { INTENT_ROUTER, LOCAL_AI_RUNTIME } from './tokens';
import { IntentRouterService } from './intent-router.service';

describe('AgentOrchestratorService (judge)', () => {
  let orchestrator: AgentOrchestratorService;
  let generatePlans: Array<() => AsyncIterable<GenerateEvent>>;
  let retrieveCalls: number;

  beforeEach(() => {
    generatePlans = [];
    retrieveCalls = 0;

    const runtime: LocalAiRuntimePort = {
      isReady: () => true,
      generate: async function* (req) {
        void req;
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
        IntentRouterService,
        ToolRegistryService,
        { provide: INTENT_ROUTER, useExisting: IntentRouterService },
        { provide: TOOL_REGISTRY, useExisting: ToolRegistryService },
        { provide: LOCAL_AI_RUNTIME, useValue: runtime },
        {
          provide: ToolDiscoveryService,
          useValue: { ensureRemoteTools: async () => undefined },
        },
        {
          provide: ToolExecutorService,
          useValue: {
            execute: async (name: string, args: Record<string, unknown>) => ({
              ok: true,
              structuredContent: { tool: name, args },
            }),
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
            retrieve: async () => {
              retrieveCalls += 1;
              return [
                {
                  id: '104.3c',
                  ruleRef: '104.3c',
                  text: '104.3c. Empty library loss.',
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
        name: 'get_card_by_name',
        description: 'named',
        domains: ['rules'],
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

  it('retrieves CR passages then answers with a tool call', async () => {
    generatePlans.push(async function* () {
      yield {
        type: 'tool_call',
        id: 'call_1',
        name: 'get_card_by_name',
        argsJson: JSON.stringify({ exact: 'Path to Exile' }),
      };
      yield { type: 'done' };
    });
    generatePlans.push(async function* () {
      yield {
        type: 'token',
        text: '## Verdict\nConfirmed\n## Answer\nPath fizzles. CR 608.2b\n## Citations\n- CR 608.2b\n',
      };
      yield { type: 'done' };
    });

    const events: TurnEvent[] = [];
    for await (const event of orchestrator.submitTurn({
      conversationId: 'c1',
      message:
        'O cara deu Path to Exile no meu bicho. Em resposta eu dei Ephemerate nele.',
    })) {
      events.push(event);
    }

    expect(retrieveCalls).toBe(1);
    expect(events.some((e) => e.type === 'status' && e.phase === 'retrieving')).toBe(
      true,
    );
    expect(events.some((e) => e.type === 'tool_start')).toBe(true);
    expect(events.some((e) => e.type === 'done')).toBe(true);

    const spanNames = events
      .filter((e): e is Extract<TurnEvent, { type: 'trace' }> => e.type === 'trace')
      .map((e) => e.span.name);
    expect(spanNames[0]).toBe('input');
    expect(spanNames).toContain('intent');
    expect(spanNames).toContain('rag_retrieve');
    expect(spanNames).toContain('tool_call');
    expect(spanNames).toContain('answer');
    expect(events.some((e) => e.type === 'trace_done')).toBe(true);
  });

  it('localizes clarify via a generate call', async () => {
    generatePlans.push(async function* () {
      yield {
        type: 'token',
        text: '1. Qual é o nome exato da carta?',
      };
      yield { type: 'done' };
    });

    const events = [];
    for await (const event of orchestrator.submitTurn({
      conversationId: 'c2',
      message:
        'Tô com o bicho na pilha, o oponente respondeu. Eu posso dar algo em resposta?',
    })) {
      events.push(event);
    }

    expect(retrieveCalls).toBe(0);
    expect(
      events.some(
        (e) =>
          e.type === 'token' && e.text.includes('nome exato da carta'),
      ),
    ).toBe(true);
    expect(events.some((e) => e.type === 'done')).toBe(true);
  });
});
