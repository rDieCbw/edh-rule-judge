import { Injectable } from '@angular/core';

import type {
  RagStorePort,
  StoredCorpusMeta,
  StoredRagChunk,
  StoredRagVector,
} from './contracts';
import { STORAGE_DB_RAG } from './keys';

const DB_VERSION = 1;
const STORE_CORPORA = 'corpora';
const STORE_CHUNKS = 'chunks';
const STORE_VECTORS = 'vectors';

/**
 * Native IndexedDB persistence for the local RAG index.
 * Chat history / model meta live in ChatIndexedDb (magic-ai-chat).
 */
@Injectable()
export class RagIndexedDb implements RagStorePort {
  private dbPromise: Promise<IDBDatabase> | null = null;

  async getCorpusMeta(corpusId: string): Promise<StoredCorpusMeta | null> {
    const db = await this.open();
    return this.idbRequest(
      db.transaction(STORE_CORPORA, 'readonly').objectStore(STORE_CORPORA).get(corpusId),
    );
  }

  async putCorpusMeta(meta: StoredCorpusMeta): Promise<void> {
    const db = await this.open();
    await this.idbRequest(
      db.transaction(STORE_CORPORA, 'readwrite').objectStore(STORE_CORPORA).put(meta),
    );
  }

  async putChunks(chunks: StoredRagChunk[]): Promise<void> {
    if (chunks.length === 0) {
      return;
    }
    const db = await this.open();
    const tx = db.transaction(STORE_CHUNKS, 'readwrite');
    const store = tx.objectStore(STORE_CHUNKS);
    for (const chunk of chunks) {
      store.put(chunk);
    }
    await this.idbTransaction(tx);
  }

  async listChunks(corpusId: string): Promise<StoredRagChunk[]> {
    const db = await this.open();
    const store = db.transaction(STORE_CHUNKS, 'readonly').objectStore(STORE_CHUNKS);
    const index = store.index('corpusId');
    return this.idbRequest(index.getAll(corpusId));
  }

  async putVectors(vectors: StoredRagVector[]): Promise<void> {
    if (vectors.length === 0) {
      return;
    }
    const db = await this.open();
    const tx = db.transaction(STORE_VECTORS, 'readwrite');
    const store = tx.objectStore(STORE_VECTORS);
    for (const vector of vectors) {
      store.put(vector);
    }
    await this.idbTransaction(tx);
  }

  async listVectors(corpusId: string): Promise<StoredRagVector[]> {
    const db = await this.open();
    const store = db.transaction(STORE_VECTORS, 'readonly').objectStore(STORE_VECTORS);
    const index = store.index('corpusId');
    return this.idbRequest(index.getAll(corpusId));
  }

  async clearCorpus(corpusId: string): Promise<void> {
    const db = await this.open();
    const chunks = await this.listChunks(corpusId);
    const vectors = await this.listVectors(corpusId);

    const tx = db.transaction(
      [STORE_CHUNKS, STORE_VECTORS, STORE_CORPORA],
      'readwrite',
    );
    const chunkStore = tx.objectStore(STORE_CHUNKS);
    const vectorStore = tx.objectStore(STORE_VECTORS);
    const corporaStore = tx.objectStore(STORE_CORPORA);

    for (const chunk of chunks) {
      chunkStore.delete(chunk.id);
    }
    for (const vector of vectors) {
      vectorStore.delete(vector.id);
    }
    corporaStore.delete(corpusId);
    await this.idbTransaction(tx);
  }

  private open(): Promise<IDBDatabase> {
    if (typeof indexedDB === 'undefined') {
      return Promise.reject(new Error('IndexedDB is not available in this environment.'));
    }
    if (!this.dbPromise) {
      this.dbPromise = new Promise((resolve, reject) => {
        const request = indexedDB.open(STORAGE_DB_RAG, DB_VERSION);
        request.onerror = () => reject(request.error ?? new Error('Failed to open RAG DB'));
        request.onsuccess = () => resolve(request.result);
        request.onupgradeneeded = () => {
          const db = request.result;
          if (!db.objectStoreNames.contains(STORE_CORPORA)) {
            db.createObjectStore(STORE_CORPORA, { keyPath: 'corpusId' });
          }
          if (!db.objectStoreNames.contains(STORE_CHUNKS)) {
            const chunks = db.createObjectStore(STORE_CHUNKS, { keyPath: 'id' });
            chunks.createIndex('corpusId', 'corpusId', { unique: false });
          }
          if (!db.objectStoreNames.contains(STORE_VECTORS)) {
            const vectors = db.createObjectStore(STORE_VECTORS, { keyPath: 'id' });
            vectors.createIndex('corpusId', 'corpusId', { unique: false });
          }
        };
      });
    }
    return this.dbPromise;
  }

  private idbRequest<T>(request: IDBRequest<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () =>
        reject(request.error ?? new Error('IndexedDB request failed'));
    });
  }

  private idbTransaction(tx: IDBTransaction): Promise<void> {
    return new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('IndexedDB transaction failed'));
      tx.onabort = () => reject(tx.error ?? new Error('IndexedDB transaction aborted'));
    });
  }
}

/** In-memory RagStore for unit tests (no IndexedDB). */
export class InMemoryRagStore implements RagStorePort {
  private readonly corpora = new Map<string, StoredCorpusMeta>();
  private readonly chunks = new Map<string, StoredRagChunk>();
  private readonly vectors = new Map<string, StoredRagVector>();

  async getCorpusMeta(corpusId: string): Promise<StoredCorpusMeta | null> {
    return this.corpora.get(corpusId) ?? null;
  }

  async putCorpusMeta(meta: StoredCorpusMeta): Promise<void> {
    this.corpora.set(meta.corpusId, meta);
  }

  async putChunks(chunks: StoredRagChunk[]): Promise<void> {
    for (const chunk of chunks) {
      this.chunks.set(chunk.id, chunk);
    }
  }

  async listChunks(corpusId: string): Promise<StoredRagChunk[]> {
    return [...this.chunks.values()].filter((c) => c.corpusId === corpusId);
  }

  async putVectors(vectors: StoredRagVector[]): Promise<void> {
    for (const vector of vectors) {
      this.vectors.set(vector.id, vector);
    }
  }

  async listVectors(corpusId: string): Promise<StoredRagVector[]> {
    return [...this.vectors.values()].filter((v) => v.corpusId === corpusId);
  }

  async clearCorpus(corpusId: string): Promise<void> {
    for (const [id, chunk] of this.chunks) {
      if (chunk.corpusId === corpusId) {
        this.chunks.delete(id);
      }
    }
    for (const [id, vector] of this.vectors) {
      if (vector.corpusId === corpusId) {
        this.vectors.delete(id);
      }
    }
    this.corpora.delete(corpusId);
  }
}
