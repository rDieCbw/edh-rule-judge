# `frontend/src/app/core/storage/rag-indexed-db.ts`

Generated API reference. Symbols: **19**.

## Reverse call index (same-file)

- `contains` ← `RagIndexedDb.open`
- `createIndex` ← `RagIndexedDb.open`
- `createObjectStore` ← `RagIndexedDb.open`
- `delete` ← `InMemoryRagStore.clearCorpus`, `RagIndexedDb.clearCorpus`
- `filter` ← `InMemoryRagStore.listChunks`, `InMemoryRagStore.listVectors`
- `get` ← `InMemoryRagStore.getCorpusMeta`, `RagIndexedDb.getCorpusMeta`
- `getAll` ← `RagIndexedDb.listChunks`, `RagIndexedDb.listVectors`
- `idbRequest` ← `RagIndexedDb.getCorpusMeta`, `RagIndexedDb.listChunks`, `RagIndexedDb.listVectors`, `RagIndexedDb.putCorpusMeta`
- `idbTransaction` ← `RagIndexedDb.clearCorpus`, `RagIndexedDb.putChunks`, `RagIndexedDb.putVectors`
- `index` ← `RagIndexedDb.listChunks`, `RagIndexedDb.listVectors`
- `listChunks` ← `RagIndexedDb.clearCorpus`
- `listVectors` ← `RagIndexedDb.clearCorpus`
- `objectStore` ← `RagIndexedDb.clearCorpus`, `RagIndexedDb.getCorpusMeta`, `RagIndexedDb.listChunks`, `RagIndexedDb.listVectors`, `RagIndexedDb.putChunks`, `RagIndexedDb.putCorpusMeta`, `RagIndexedDb.putVectors`
- `open` ← `RagIndexedDb.clearCorpus`, `RagIndexedDb.getCorpusMeta`, `RagIndexedDb.listChunks`, `RagIndexedDb.listVectors`, `RagIndexedDb.open`, `RagIndexedDb.putChunks`, `RagIndexedDb.putCorpusMeta`, `RagIndexedDb.putVectors`
- `put` ← `RagIndexedDb.putChunks`, `RagIndexedDb.putCorpusMeta`, `RagIndexedDb.putVectors`
- `reject` ← `RagIndexedDb.idbRequest`, `RagIndexedDb.idbTransaction`, `RagIndexedDb.open`
- `resolve` ← `RagIndexedDb.idbRequest`, `RagIndexedDb.idbTransaction`, `RagIndexedDb.open`
- `set` ← `InMemoryRagStore.putChunks`, `InMemoryRagStore.putCorpusMeta`, `InMemoryRagStore.putVectors`
- `transaction` ← `RagIndexedDb.clearCorpus`, `RagIndexedDb.getCorpusMeta`, `RagIndexedDb.listChunks`, `RagIndexedDb.listVectors`, `RagIndexedDb.putChunks`, `RagIndexedDb.putCorpusMeta`, `RagIndexedDb.putVectors`
- `values` ← `InMemoryRagStore.listChunks`, `InMemoryRagStore.listVectors`

## Symbols

### `RagIndexedDb`
- **Kind:** class
- **File:** `frontend/src/app/core/storage/rag-indexed-db.ts:20`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `@Injectable()`
- **Called by:** see module reverse index / flow diagrams

### `RagIndexedDb.getCorpusMeta`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/rag-indexed-db.ts:24`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `corpusId`: `string`
- **Returns:** `Promise<StoredCorpusMeta | null>`
- **Calls:** `db.transaction()`, `db.transaction(STORE_CORPORA, 'readonly').objectStore()`, `db.transaction(STORE_CORPORA, 'readonly').objectStore(STORE_CORPORA).get()`, `this.idbRequest()`, `this.open()`
- **Called by:** see module reverse index / flow diagrams

### `RagIndexedDb.putCorpusMeta`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/rag-indexed-db.ts:31`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `meta`: `StoredCorpusMeta`
- **Returns:** `Promise<void>`
- **Calls:** `db.transaction()`, `db.transaction(STORE_CORPORA, 'readwrite').objectStore()`, `db.transaction(STORE_CORPORA, 'readwrite').objectStore(STORE_CORPORA).put()`, `this.idbRequest()`, `this.open()`
- **Called by:** see module reverse index / flow diagrams

### `RagIndexedDb.putChunks`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/rag-indexed-db.ts:38`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `chunks`: `StoredRagChunk[]`
- **Returns:** `Promise<void>`
- **Calls:** `db.transaction()`, `store.put()`, `this.idbTransaction()`, `this.open()`, `tx.objectStore()`
- **Called by:** see module reverse index / flow diagrams

### `RagIndexedDb.listChunks`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/rag-indexed-db.ts:51`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `corpusId`: `string`
- **Returns:** `Promise<StoredRagChunk[]>`
- **Calls:** `db.transaction()`, `db.transaction(STORE_CHUNKS, 'readonly').objectStore()`, `index.getAll()`, `store.index()`, `this.idbRequest()`, `this.open()`
- **Called by:** `RagIndexedDb.clearCorpus`

### `RagIndexedDb.putVectors`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/rag-indexed-db.ts:58`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `vectors`: `StoredRagVector[]`
- **Returns:** `Promise<void>`
- **Calls:** `db.transaction()`, `store.put()`, `this.idbTransaction()`, `this.open()`, `tx.objectStore()`
- **Called by:** see module reverse index / flow diagrams

### `RagIndexedDb.listVectors`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/rag-indexed-db.ts:71`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `corpusId`: `string`
- **Returns:** `Promise<StoredRagVector[]>`
- **Calls:** `db.transaction()`, `db.transaction(STORE_VECTORS, 'readonly').objectStore()`, `index.getAll()`, `store.index()`, `this.idbRequest()`, `this.open()`
- **Called by:** `RagIndexedDb.clearCorpus`

### `RagIndexedDb.clearCorpus`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/rag-indexed-db.ts:78`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `corpusId`: `string`
- **Returns:** `Promise<void>`
- **Calls:** `chunkStore.delete()`, `corporaStore.delete()`, `db.transaction()`, `this.idbTransaction()`, `this.listChunks()`, `this.listVectors()`, `this.open()`, `tx.objectStore()`, `vectorStore.delete()`
- **Called by:** see module reverse index / flow diagrams

### `RagIndexedDb.open`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/rag-indexed-db.ts:101`
- **Export:** no
- **Visibility:** private
- **Parameters:** *(none)*
- **Returns:** `Promise<IDBDatabase>`
- **Calls:** `Promise.reject()`, `chunks.createIndex()`, `db.createObjectStore()`, `db.objectStoreNames.contains()`, `indexedDB.open()`, `reject()`, `resolve()`, `vectors.createIndex()`
- **Called by:** `RagIndexedDb.getCorpusMeta`, `RagIndexedDb.putCorpusMeta`, `RagIndexedDb.putChunks`, `RagIndexedDb.listChunks`, `RagIndexedDb.putVectors`, `RagIndexedDb.listVectors`, `RagIndexedDb.clearCorpus`, `RagIndexedDb.open`

### `RagIndexedDb.idbRequest`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/rag-indexed-db.ts:129`
- **Export:** no
- **Visibility:** private
- **Parameters:**
  - `request`: `IDBRequest<T>`
- **Returns:** `Promise<T>`
- **Calls:** `reject()`, `resolve()`
- **Called by:** `RagIndexedDb.getCorpusMeta`, `RagIndexedDb.putCorpusMeta`, `RagIndexedDb.listChunks`, `RagIndexedDb.listVectors`

### `RagIndexedDb.idbTransaction`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/rag-indexed-db.ts:137`
- **Export:** no
- **Visibility:** private
- **Parameters:**
  - `tx`: `IDBTransaction`
- **Returns:** `Promise<void>`
- **Calls:** `reject()`, `resolve()`
- **Called by:** `RagIndexedDb.putChunks`, `RagIndexedDb.putVectors`, `RagIndexedDb.clearCorpus`

### `InMemoryRagStore`
- **Kind:** class
- **File:** `frontend/src/app/core/storage/rag-indexed-db.ts:147`
- **Export:** yes
- **Visibility:** public
- **Called by:** see module reverse index / flow diagrams

### `InMemoryRagStore.getCorpusMeta`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/rag-indexed-db.ts:152`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `corpusId`: `string`
- **Returns:** `Promise<StoredCorpusMeta | null>`
- **Calls:** `this.corpora.get()`
- **Called by:** see module reverse index / flow diagrams

### `InMemoryRagStore.putCorpusMeta`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/rag-indexed-db.ts:156`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `meta`: `StoredCorpusMeta`
- **Returns:** `Promise<void>`
- **Calls:** `this.corpora.set()`
- **Called by:** see module reverse index / flow diagrams

### `InMemoryRagStore.putChunks`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/rag-indexed-db.ts:160`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `chunks`: `StoredRagChunk[]`
- **Returns:** `Promise<void>`
- **Calls:** `this.chunks.set()`
- **Called by:** see module reverse index / flow diagrams

### `InMemoryRagStore.listChunks`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/rag-indexed-db.ts:166`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `corpusId`: `string`
- **Returns:** `Promise<StoredRagChunk[]>`
- **Calls:** `[...this.chunks.values()].filter()`, `this.chunks.values()`
- **Called by:** `RagIndexedDb.clearCorpus`

### `InMemoryRagStore.putVectors`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/rag-indexed-db.ts:170`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `vectors`: `StoredRagVector[]`
- **Returns:** `Promise<void>`
- **Calls:** `this.vectors.set()`
- **Called by:** see module reverse index / flow diagrams

### `InMemoryRagStore.listVectors`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/rag-indexed-db.ts:176`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `corpusId`: `string`
- **Returns:** `Promise<StoredRagVector[]>`
- **Calls:** `[...this.vectors.values()].filter()`, `this.vectors.values()`
- **Called by:** `RagIndexedDb.clearCorpus`

### `InMemoryRagStore.clearCorpus`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/rag-indexed-db.ts:180`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `corpusId`: `string`
- **Returns:** `Promise<void>`
- **Calls:** `this.chunks.delete()`, `this.corpora.delete()`, `this.vectors.delete()`
- **Called by:** see module reverse index / flow diagrams
