import type { Provider } from '@angular/core';

import {
  AGENT_ORCHESTRATOR,
  AIRuntimeService,
  AgentOrchestratorService,
  INTENT_ROUTER,
  IntentRouterService,
  EntityExtractService,
  LOCAL_AI_RUNTIME,
  MODEL_MANAGER,
  ModelManagerService,
} from './ai';
import { EmbeddingEngineService } from './ai/embedding-engine.service';
import { AppBootstrapService } from './bootstrap';
import {
  EMBEDDING_ENGINE,
  LOCAL_RAG_ENGINE,
  LocalRagEngineService,
} from './rag';
import {
  MCP_CLIENT,
  McpClientService,
  TOOL_REGISTRY,
  ToolDiscoveryService,
  ToolExecutorService,
  ToolRegistryService,
} from './mcp';
import {
  ChatIndexedDb,
  INDEXED_DB,
  RAG_STORE,
  RagIndexedDb,
} from './storage';

/** Registers architecture ports — real AI, RAG, MCP client, and orchestrator. */
export const coreAiProviders: Provider[] = [
  AIRuntimeService,
  EmbeddingEngineService,
  ModelManagerService,
  LocalRagEngineService,
  RagIndexedDb,
  ChatIndexedDb,
  McpClientService,
  ToolRegistryService,
  ToolDiscoveryService,
  ToolExecutorService,
  IntentRouterService,
  EntityExtractService,
  AgentOrchestratorService,
  AppBootstrapService,
  { provide: AGENT_ORCHESTRATOR, useExisting: AgentOrchestratorService },
  { provide: INTENT_ROUTER, useExisting: IntentRouterService },
  { provide: LOCAL_AI_RUNTIME, useExisting: AIRuntimeService },
  { provide: MODEL_MANAGER, useExisting: ModelManagerService },
  { provide: MCP_CLIENT, useExisting: McpClientService },
  { provide: TOOL_REGISTRY, useExisting: ToolRegistryService },
  { provide: LOCAL_RAG_ENGINE, useExisting: LocalRagEngineService },
  { provide: EMBEDDING_ENGINE, useExisting: EmbeddingEngineService },
  { provide: RAG_STORE, useExisting: RagIndexedDb },
  { provide: INDEXED_DB, useExisting: ChatIndexedDb },
];
