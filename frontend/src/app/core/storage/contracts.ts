import type { Domain } from '../../shared';
import type { ModelKind } from '../ai/contracts';
import type { TurnTrace } from '../ai/turn-trace';

export type StoredConversation = {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
};

export type StoredTurn = {
  conversationId: string;
  turnId: string;
  createdAt: string;
  userMessage: string;
  assistantMessage: string;
  intent: Domain;
  toolTrace: {
    name: string;
    args: Record<string, unknown>;
    ok: boolean;
    result?: unknown;
  }[];
  passageIds: string[];
  /** Structured citations from LLM extraction (no regex). */
  citations?: string[];
  /** Optional Flow Trace for UI inspection / export. */
  trace?: TurnTrace;
};

export type StoredCorpusMeta = {
  corpusId: string;
  version: string | null;
  modelId: string | null;
  chunkCount: number;
  updatedAt: string | null;
};

export type StoredRagChunk = {
  id: string;
  corpusId: string;
  ruleRef: string;
  text: string;
  sectionId: string;
  parentId: string | null;
  crossReferences: string[];
  corpusVersion: string;
  modelId: string;
};

export type StoredRagVector = {
  id: string;
  corpusId: string;
  embedding: number[];
};

export type StoredModelMeta = {
  modelId: string;
  kind: ModelKind;
  version: string;
  bytes: number;
  installedAt: string;
  storageBackend: 'cache' | 'opfs';
};

export interface IndexedDbPort {
  listConversations(): Promise<StoredConversation[]>;
  putConversation(conversation: StoredConversation): Promise<void>;
  deleteConversation(id: string): Promise<void>;
  getTurn(conversationId: string, turnId: string): Promise<StoredTurn | null>;
  putTurn(turn: StoredTurn): Promise<void>;
  listTurns(conversationId: string): Promise<StoredTurn[]>;
  getCorpusMeta(corpusId: string): Promise<StoredCorpusMeta | null>;
  putCorpusMeta(meta: StoredCorpusMeta): Promise<void>;
  getModelMeta(modelId: string): Promise<StoredModelMeta | null>;
  putModelMeta(meta: StoredModelMeta): Promise<void>;
  clearAll(): Promise<void>;
}

/** Dedicated RAG persistence — corpora / chunks / vectors in magic-ai-rag. */
export interface RagStorePort {
  getCorpusMeta(corpusId: string): Promise<StoredCorpusMeta | null>;
  putCorpusMeta(meta: StoredCorpusMeta): Promise<void>;
  putChunks(chunks: StoredRagChunk[]): Promise<void>;
  listChunks(corpusId: string): Promise<StoredRagChunk[]>;
  putVectors(vectors: StoredRagVector[]): Promise<void>;
  listVectors(corpusId: string): Promise<StoredRagVector[]>;
  clearCorpus(corpusId: string): Promise<void>;
}
