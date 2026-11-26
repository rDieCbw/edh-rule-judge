import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { RulesApiService } from '../api';
import { EMBEDDING_MODEL_ID } from '../ai/model-catalog';
import { EMBEDDING_ENGINE } from './tokens';
import { RAG_STORE } from '../storage/tokens';
import { COMPREHENSIVE_RULES_CORPUS_ID } from '../storage/keys';
import type { StoredRagChunk, StoredRagVector } from '../storage/contracts';
import type { CorpusId } from '../../shared/models/domain';

import type {
  EnsureIndexOptions,
  LocalRagEnginePort,
  RagIndexStatus,
  RagPassage,
  RagQuery,
} from './contracts';
import { hybridRetrieve, type HybridChunk } from './hybrid-retrieve';
import { chunkComprehensiveRules } from './rules-chunker';

const EMBED_BATCH_SIZE = 24;

type MemoryIndex = {
  corpusId: CorpusId;
  version: string;
  modelId: string;
  chunks: HybridChunk[];
};

@Injectable()
export class LocalRagEngineService implements LocalRagEnginePort {
  private readonly rulesApi = inject(RulesApiService);
  private readonly embeddings = inject(EMBEDDING_ENGINE);
  private readonly store = inject(RAG_STORE);

  private memory: MemoryIndex | null = null;

  readonly indexing = signal(false);
  readonly indexProgress = signal(0);
  readonly lastIndexError = signal<string | null>(null);

  async indexStatus(corpusId: CorpusId): Promise<RagIndexStatus> {
    const meta = await this.store.getCorpusMeta(corpusId);
    if (!meta?.version || !meta.modelId || meta.chunkCount <= 0) {
      return { ready: false, version: meta?.version ?? null, modelId: meta?.modelId ?? null, chunkCount: meta?.chunkCount ?? 0 };
    }
    const ready = meta.modelId === EMBEDDING_MODEL_ID;
    return {
      ready,
      version: meta.version,
      modelId: meta.modelId,
      chunkCount: meta.chunkCount,
    };
  }

  async ensureIndex(opts: EnsureIndexOptions = {}): Promise<RagIndexStatus> {
    const corpusId = COMPREHENSIVE_RULES_CORPUS_ID;
    this.lastIndexError.set(null);
    this.indexing.set(true);
    this.indexProgress.set(0);

    try {
      const metadata = await firstValueFrom(this.rulesApi.getMetadata());
      const existing = await this.store.getCorpusMeta(corpusId);

      if (
        !opts.force &&
        existing?.version === metadata.version &&
        existing.modelId === EMBEDDING_MODEL_ID &&
        existing.chunkCount > 0
      ) {
        this.indexProgress.set(1);
        await this.warmMemory(corpusId);
        return {
          ready: true,
          version: existing.version,
          modelId: existing.modelId,
          chunkCount: existing.chunkCount,
        };
      }

      if (!this.embeddings.isReady()) {
        throw new Error('Load the embedding model before indexing rules.');
      }

      opts.onProgress?.(0.05);
      this.indexProgress.set(0.05);

      const document = await firstValueFrom(this.rulesApi.getDocument());
      const chunks = chunkComprehensiveRules(document, EMBEDDING_MODEL_ID);
      if (chunks.length === 0) {
        throw new Error('Rules document produced no indexable chunks.');
      }

      opts.onProgress?.(0.1);
      this.indexProgress.set(0.1);

      await this.store.clearCorpus(corpusId);
      this.memory = null;

      const vectors: StoredRagVector[] = [];
      const totalBatches = Math.ceil(chunks.length / EMBED_BATCH_SIZE);

      for (let i = 0; i < chunks.length; i += EMBED_BATCH_SIZE) {
        const batch = chunks.slice(i, i + EMBED_BATCH_SIZE);
        const embeddings = await this.embeddings.embed(batch.map((c) => c.text));
        for (let j = 0; j < batch.length; j += 1) {
          const chunk = batch[j]!;
          const embedding = embeddings[j];
          if (!embedding) {
            throw new Error(`Missing embedding for chunk ${chunk.id}`);
          }
          vectors.push({
            id: chunk.id,
            corpusId,
            embedding,
          });
        }
        const batchIndex = Math.floor(i / EMBED_BATCH_SIZE) + 1;
        const progress = 0.1 + (0.8 * batchIndex) / totalBatches;
        opts.onProgress?.(progress);
        this.indexProgress.set(progress);
      }

      await this.store.putChunks(chunks);
      await this.store.putVectors(vectors);
      await this.store.putCorpusMeta({
        corpusId,
        version: document.metadata.version,
        modelId: EMBEDDING_MODEL_ID,
        chunkCount: chunks.length,
        updatedAt: new Date().toISOString(),
      });

      this.memory = {
        corpusId,
        version: document.metadata.version,
        modelId: EMBEDDING_MODEL_ID,
        chunks: mergeChunksAndVectors(chunks, vectors),
      };

      opts.onProgress?.(1);
      this.indexProgress.set(1);

      return {
        ready: true,
        version: document.metadata.version,
        modelId: EMBEDDING_MODEL_ID,
        chunkCount: chunks.length,
      };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Rules index failed.';
      this.lastIndexError.set(message);
      throw error;
    } finally {
      this.indexing.set(false);
    }
  }

  async retrieve(query: RagQuery): Promise<RagPassage[]> {
    if (!query.text.trim() || query.topK <= 0) {
      return [];
    }

    const status = await this.indexStatus(query.corpusId);
    if (!status.ready) {
      return [];
    }

    if (!this.embeddings.isReady()) {
      throw new Error('Embedding engine is not ready for retrieval.');
    }

    await this.warmMemory(query.corpusId);
    if (!this.memory || this.memory.chunks.length === 0) {
      return [];
    }

    const [queryEmbedding] = await this.embeddings.embed([query.text]);
    if (!queryEmbedding) {
      return [];
    }

    // Neural rerank is deferred; hybrid RRF is the Stage 6 retrieve strategy.
    return hybridRetrieve(
      query.text,
      queryEmbedding,
      this.memory.chunks,
      query.topK,
      query.ruleIds ?? [],
    );
  }

  private async warmMemory(corpusId: CorpusId): Promise<void> {
    const meta = await this.store.getCorpusMeta(corpusId);
    if (
      this.memory &&
      this.memory.corpusId === corpusId &&
      meta?.version === this.memory.version &&
      meta.modelId === this.memory.modelId
    ) {
      return;
    }

    const [chunks, vectors] = await Promise.all([
      this.store.listChunks(corpusId),
      this.store.listVectors(corpusId),
    ]);

    if (!meta?.version || !meta.modelId || chunks.length === 0) {
      this.memory = null;
      return;
    }

    this.memory = {
      corpusId,
      version: meta.version,
      modelId: meta.modelId,
      chunks: mergeChunksAndVectors(chunks, vectors),
    };
  }
}

function mergeChunksAndVectors(
  chunks: StoredRagChunk[],
  vectors: StoredRagVector[],
): HybridChunk[] {
  const byId = new Map(vectors.map((v) => [v.id, v.embedding]));
  const merged: HybridChunk[] = [];
  for (const chunk of chunks) {
    const embedding = byId.get(chunk.id);
    if (!embedding) {
      continue;
    }
    merged.push({
      id: chunk.id,
      ruleRef: chunk.ruleRef,
      text: chunk.text,
      embedding,
    });
  }
  return merged;
}
