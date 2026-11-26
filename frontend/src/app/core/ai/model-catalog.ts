import type { ModelCatalogEntry } from './contracts';

/** Allowlisted models only — no arbitrary remote URLs. */
export const CHAT_MODEL_ID = 'Qwen2.5-0.5B-Instruct-q4f16_1-MLC';
/** Multilingual MiniLM so PT/EN queries retrieve English CR text. */
export const EMBEDDING_MODEL_ID =
  'Xenova/paraphrase-multilingual-MiniLM-L12-v2';

export const MODEL_CATALOG: readonly ModelCatalogEntry[] = [
  {
    modelId: CHAT_MODEL_ID,
    kind: 'chat',
    displayName: 'Qwen2.5 0.5B Instruct (q4f16)',
    approxBytes: 350 * 1024 * 1024,
    supportsTools: false,
  },
  {
    modelId: EMBEDDING_MODEL_ID,
    kind: 'embedding',
    displayName: 'Multilingual MiniLM L12 (embeddings)',
    approxBytes: 120 * 1024 * 1024,
  },
] as const;

export function getCatalogEntry(modelId: string): ModelCatalogEntry | undefined {
  return MODEL_CATALOG.find((entry) => entry.modelId === modelId);
}
