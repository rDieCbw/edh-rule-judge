import type { CorpusId } from '../../shared/models/domain';

export type RagQuery = {
  corpusId: CorpusId;
  text: string;
  topK: number;
  rerank?: boolean;
};

export type RagPassage = {
  id: string;
  ruleRef?: string;
  text: string;
  score: number;
};

export type RagIndexStatus = {
  ready: boolean;
  version: string | null;
  modelId?: string | null;
  chunkCount?: number;
};

export type EnsureIndexOptions = {
  force?: boolean;
  onProgress?: (progress: number) => void;
};

export interface LocalRagEnginePort {
  retrieve(query: RagQuery): Promise<RagPassage[]>;
  indexStatus(corpusId: CorpusId): Promise<RagIndexStatus>;
  ensureIndex(opts?: EnsureIndexOptions): Promise<RagIndexStatus>;
}

export interface EmbeddingEnginePort {
  isReady(): boolean;
  embed(texts: string[]): Promise<number[][]>;
}
