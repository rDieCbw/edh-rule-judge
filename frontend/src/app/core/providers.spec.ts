import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';

import {
  AGENT_ORCHESTRATOR,
  AgentOrchestratorService,
  AIRuntimeService,
  INTENT_ROUTER,
  IntentRouterService,
  LOCAL_AI_RUNTIME,
  MODEL_MANAGER,
  ModelManagerService,
} from './ai';
import { EmbeddingEngineService } from './ai/embedding-engine.service';
import {
  MCP_CLIENT,
  McpClientService,
  TOOL_REGISTRY,
  ToolRegistryService,
} from './mcp';
import { AppBootstrapService } from './bootstrap';
import {
  EMBEDDING_ENGINE,
  LOCAL_RAG_ENGINE,
  LocalRagEngineService,
} from './rag';
import {
  INDEXED_DB,
  InMemoryChatStore,
  InMemoryRagStore,
  RAG_STORE,
} from './storage';
import { coreAiProviders } from './providers';

describe('coreAiProviders', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        ...coreAiProviders,
        { provide: RAG_STORE, useClass: InMemoryRagStore },
        { provide: INDEXED_DB, useClass: InMemoryChatStore },
      ],
    });
  });

  it('wires real AI, RAG, MCP, and orchestrator services', async () => {
    expect(TestBed.inject(LOCAL_AI_RUNTIME)).toBeInstanceOf(AIRuntimeService);
    expect(TestBed.inject(MODEL_MANAGER)).toBeInstanceOf(ModelManagerService);
    expect(TestBed.inject(EMBEDDING_ENGINE)).toBeInstanceOf(
      EmbeddingEngineService,
    );
    expect(TestBed.inject(LOCAL_RAG_ENGINE)).toBeInstanceOf(
      LocalRagEngineService,
    );
    expect(TestBed.inject(MCP_CLIENT)).toBeInstanceOf(McpClientService);
    expect(TestBed.inject(TOOL_REGISTRY)).toBeInstanceOf(ToolRegistryService);
    expect(TestBed.inject(INTENT_ROUTER)).toBeInstanceOf(IntentRouterService);
    expect(TestBed.inject(AGENT_ORCHESTRATOR)).toBeInstanceOf(
      AgentOrchestratorService,
    );
    expect(TestBed.inject(AppBootstrapService)).toBeInstanceOf(
      AppBootstrapService,
    );
    expect(TestBed.inject(RAG_STORE)).toBeInstanceOf(InMemoryRagStore);
    expect(TestBed.inject(LOCAL_AI_RUNTIME).isReady()).toBe(false);
    expect(TestBed.inject(TOOL_REGISTRY).get('search_local_rules')?.source).toBe(
      'local',
    );
    expect(
      await TestBed.inject(LOCAL_RAG_ENGINE).retrieve({
        corpusId: 'comprehensive_rules',
        text: 'stack',
        topK: 3,
      }),
    ).toEqual([]);
    expect(TestBed.inject(EMBEDDING_ENGINE).isReady()).toBe(false);
    expect(await TestBed.inject(INDEXED_DB).listTurns('c1')).toEqual([]);

    const intent = await TestBed.inject(INTENT_ROUTER).classify({
      message: 'How does the stack work?',
      availableTools: ['search_local_rules'],
      availableCorpora: ['comprehensive_rules'],
    });
    // Runtime not ready → safe LLM fallback defaults to rules.
    expect(intent.domain).toBe('rules');
    expect(intent.usedFallback).toBe(true);
  });
});
