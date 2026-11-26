import { InjectionToken } from '@angular/core';

import type { EmbeddingEnginePort, LocalRagEnginePort } from './contracts';

export const LOCAL_RAG_ENGINE = new InjectionToken<LocalRagEnginePort>(
  'LOCAL_RAG_ENGINE',
);

export const EMBEDDING_ENGINE = new InjectionToken<EmbeddingEnginePort>(
  'EMBEDDING_ENGINE',
);
