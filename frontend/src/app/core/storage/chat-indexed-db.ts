import { Injectable } from '@angular/core';

import type {
  IndexedDbPort,
  StoredConversation,
  StoredCorpusMeta,
  StoredModelMeta,
  StoredTurn,
} from './contracts';
import { STORAGE_DB_CHAT } from './keys';

const DB_VERSION = 1;
const STORE_CONVERSATIONS = 'conversations';
const STORE_TURNS = 'turns';
const STORE_CORPORA = 'corpora';
const STORE_MODELS = 'models';

@Injectable()
export class ChatIndexedDb implements IndexedDbPort {
  private dbPromise: Promise<IDBDatabase> | null = null;

  async listConversations(): Promise<StoredConversation[]> {
    const db = await this.open();
    const rows = await this.idbRequest<StoredConversation[]>(
      db.transaction(STORE_CONVERSATIONS, 'readonly').objectStore(STORE_CONVERSATIONS).getAll(),
    );
    return rows.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  async putConversation(conversation: StoredConversation): Promise<void> {
    const db = await this.open();
    await this.idbRequest(
      db
        .transaction(STORE_CONVERSATIONS, 'readwrite')
        .objectStore(STORE_CONVERSATIONS)
        .put(conversation),
    );
  }

  async deleteConversation(id: string): Promise<void> {
    const db = await this.open();
    const turns = await this.listTurns(id);
    const tx = db.transaction([STORE_CONVERSATIONS, STORE_TURNS], 'readwrite');
    tx.objectStore(STORE_CONVERSATIONS).delete(id);
    const turnStore = tx.objectStore(STORE_TURNS);
    for (const turn of turns) {
      turnStore.delete(turnKey(turn.conversationId, turn.turnId));
    }
    await this.idbTransaction(tx);
  }

  async getTurn(
    conversationId: string,
    turnId: string,
  ): Promise<StoredTurn | null> {
    const db = await this.open();
    return this.idbRequest(
      db
        .transaction(STORE_TURNS, 'readonly')
        .objectStore(STORE_TURNS)
        .get(turnKey(conversationId, turnId)),
    );
  }

  async putTurn(turn: StoredTurn): Promise<void> {
    const db = await this.open();
    await this.idbRequest(
      db
        .transaction(STORE_TURNS, 'readwrite')
        .objectStore(STORE_TURNS)
        .put({ ...turn, _key: turnKey(turn.conversationId, turn.turnId) }),
    );
  }

  async listTurns(conversationId: string): Promise<StoredTurn[]> {
    const db = await this.open();
    const index = db
      .transaction(STORE_TURNS, 'readonly')
      .objectStore(STORE_TURNS)
      .index('conversationId');
    const rows = await this.idbRequest<StoredTurn[]>(index.getAll(conversationId));
    return rows.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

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

  async getModelMeta(modelId: string): Promise<StoredModelMeta | null> {
    const db = await this.open();
    return this.idbRequest(
      db.transaction(STORE_MODELS, 'readonly').objectStore(STORE_MODELS).get(modelId),
    );
  }

  async putModelMeta(meta: StoredModelMeta): Promise<void> {
    const db = await this.open();
    await this.idbRequest(
      db.transaction(STORE_MODELS, 'readwrite').objectStore(STORE_MODELS).put(meta),
    );
  }

  async clearAll(): Promise<void> {
    const db = await this.open();
    const tx = db.transaction(
      [STORE_CONVERSATIONS, STORE_TURNS, STORE_CORPORA, STORE_MODELS],
      'readwrite',
    );
    tx.objectStore(STORE_CONVERSATIONS).clear();
    tx.objectStore(STORE_TURNS).clear();
    tx.objectStore(STORE_CORPORA).clear();
    tx.objectStore(STORE_MODELS).clear();
    await this.idbTransaction(tx);
  }

  private open(): Promise<IDBDatabase> {
    if (typeof indexedDB === 'undefined') {
      return Promise.reject(new Error('IndexedDB is not available.'));
    }
    if (!this.dbPromise) {
      this.dbPromise = new Promise((resolve, reject) => {
        const request = indexedDB.open(STORAGE_DB_CHAT, DB_VERSION);
        request.onerror = () =>
          reject(request.error ?? new Error('Failed to open chat DB'));
        request.onsuccess = () => resolve(request.result);
        request.onupgradeneeded = () => {
          const db = request.result;
          if (!db.objectStoreNames.contains(STORE_CONVERSATIONS)) {
            db.createObjectStore(STORE_CONVERSATIONS, { keyPath: 'id' });
          }
          if (!db.objectStoreNames.contains(STORE_TURNS)) {
            const turns = db.createObjectStore(STORE_TURNS, { keyPath: '_key' });
            turns.createIndex('conversationId', 'conversationId', {
              unique: false,
            });
          }
          if (!db.objectStoreNames.contains(STORE_CORPORA)) {
            db.createObjectStore(STORE_CORPORA, { keyPath: 'corpusId' });
          }
          if (!db.objectStoreNames.contains(STORE_MODELS)) {
            db.createObjectStore(STORE_MODELS, { keyPath: 'modelId' });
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
      tx.onerror = () =>
        reject(tx.error ?? new Error('IndexedDB transaction failed'));
      tx.onabort = () =>
        reject(tx.error ?? new Error('IndexedDB transaction aborted'));
    });
  }
}

function turnKey(conversationId: string, turnId: string): string {
  return `${conversationId}::${turnId}`;
}

/** In-memory chat store for unit tests. */
export class InMemoryChatStore implements IndexedDbPort {
  private readonly conversations = new Map<string, StoredConversation>();
  private readonly turns = new Map<string, StoredTurn>();
  private readonly corpora = new Map<string, StoredCorpusMeta>();
  private readonly models = new Map<string, StoredModelMeta>();

  async listConversations(): Promise<StoredConversation[]> {
    return [...this.conversations.values()].sort((a, b) =>
      b.updatedAt.localeCompare(a.updatedAt),
    );
  }

  async putConversation(conversation: StoredConversation): Promise<void> {
    this.conversations.set(conversation.id, conversation);
  }

  async deleteConversation(id: string): Promise<void> {
    this.conversations.delete(id);
    for (const [key, turn] of this.turns) {
      if (turn.conversationId === id) {
        this.turns.delete(key);
      }
    }
  }

  async getTurn(
    conversationId: string,
    turnId: string,
  ): Promise<StoredTurn | null> {
    return this.turns.get(turnKey(conversationId, turnId)) ?? null;
  }

  async putTurn(turn: StoredTurn): Promise<void> {
    this.turns.set(turnKey(turn.conversationId, turn.turnId), turn);
  }

  async listTurns(conversationId: string): Promise<StoredTurn[]> {
    return [...this.turns.values()]
      .filter((t) => t.conversationId === conversationId)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  async getCorpusMeta(corpusId: string): Promise<StoredCorpusMeta | null> {
    return this.corpora.get(corpusId) ?? null;
  }

  async putCorpusMeta(meta: StoredCorpusMeta): Promise<void> {
    this.corpora.set(meta.corpusId, meta);
  }

  async getModelMeta(modelId: string): Promise<StoredModelMeta | null> {
    return this.models.get(modelId) ?? null;
  }

  async putModelMeta(meta: StoredModelMeta): Promise<void> {
    this.models.set(meta.modelId, meta);
  }

  async clearAll(): Promise<void> {
    this.conversations.clear();
    this.turns.clear();
    this.corpora.clear();
    this.models.clear();
  }
}
