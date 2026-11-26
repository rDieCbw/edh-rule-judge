import { InjectionToken } from '@angular/core';

import type {
  AgentOrchestratorPort,
  IntentRouterPort,
  LocalAiRuntimePort,
  ModelManagerPort,
} from './contracts';

export const AGENT_ORCHESTRATOR = new InjectionToken<AgentOrchestratorPort>(
  'AGENT_ORCHESTRATOR',
);

export const INTENT_ROUTER = new InjectionToken<IntentRouterPort>('INTENT_ROUTER');

export const LOCAL_AI_RUNTIME = new InjectionToken<LocalAiRuntimePort>(
  'LOCAL_AI_RUNTIME',
);

export const MODEL_MANAGER = new InjectionToken<ModelManagerPort>('MODEL_MANAGER');
