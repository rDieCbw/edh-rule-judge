import { InjectionToken } from '@angular/core';

import type { IndexedDbPort, RagStorePort } from './contracts';

export const INDEXED_DB = new InjectionToken<IndexedDbPort>('INDEXED_DB');

export const RAG_STORE = new InjectionToken<RagStorePort>('RAG_STORE');
