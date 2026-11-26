# `frontend/src/app/core/rag/local-rag-engine.service.ts`

Generated API reference. Symbols: **7**.

## Reverse call index (same-file)

- `all` ← `LocalRagEngineService.warmMemory`
- `ceil` ← `LocalRagEngineService.ensureIndex`
- `chunkComprehensiveRules` ← `LocalRagEngineService.ensureIndex`
- `clearCorpus` ← `LocalRagEngineService.ensureIndex`
- `embed` ← `LocalRagEngineService.ensureIndex`, `LocalRagEngineService.retrieve`
- `firstValueFrom` ← `LocalRagEngineService.ensureIndex`
- `floor` ← `LocalRagEngineService.ensureIndex`
- `get` ← `mergeChunksAndVectors`
- `getCorpusMeta` ← `LocalRagEngineService.ensureIndex`, `LocalRagEngineService.indexStatus`, `LocalRagEngineService.warmMemory`
- `getDocument` ← `LocalRagEngineService.ensureIndex`
- `getMetadata` ← `LocalRagEngineService.ensureIndex`
- `hybridRetrieve` ← `LocalRagEngineService.retrieve`
- `indexStatus` ← `LocalRagEngineService.retrieve`
- `isReady` ← `LocalRagEngineService.ensureIndex`, `LocalRagEngineService.retrieve`
- `listChunks` ← `LocalRagEngineService.warmMemory`
- `listVectors` ← `LocalRagEngineService.warmMemory`
- `map` ← `LocalRagEngineService.ensureIndex`, `mergeChunksAndVectors`
- `mergeChunksAndVectors` ← `LocalRagEngineService.ensureIndex`, `LocalRagEngineService.warmMemory`
- `onProgress` ← `LocalRagEngineService.ensureIndex`
- `push` ← `LocalRagEngineService.ensureIndex`, `mergeChunksAndVectors`
- `putChunks` ← `LocalRagEngineService.ensureIndex`
- `putCorpusMeta` ← `LocalRagEngineService.ensureIndex`
- `putVectors` ← `LocalRagEngineService.ensureIndex`
- `set` ← `LocalRagEngineService.ensureIndex`
- `slice` ← `LocalRagEngineService.ensureIndex`
- `toISOString` ← `LocalRagEngineService.ensureIndex`
- `trim` ← `LocalRagEngineService.retrieve`
- `warmMemory` ← `LocalRagEngineService.ensureIndex`, `LocalRagEngineService.retrieve`

## Symbols

### `MemoryIndex`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/local-rag-engine.service.ts:24`
- **Export:** no
- **Visibility:** public
- **Returns:** `{
  corpusId: CorpusId;
  version: string;
  modelId: string;
  chunks: HybridChunk[];
}`
- **Called by:** see module reverse index / flow diagrams

### `LocalRagEngineService`
- **Kind:** class
- **File:** `frontend/src/app/core/rag/local-rag-engine.service.ts:31`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `@Injectable()`
- **Called by:** see module reverse index / flow diagrams

### `LocalRagEngineService.indexStatus`
- **Kind:** method
- **File:** `frontend/src/app/core/rag/local-rag-engine.service.ts:43`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `corpusId`: `CorpusId`
- **Returns:** `Promise<RagIndexStatus>`
- **Calls:** `this.store.getCorpusMeta()`
- **Called by:** `LocalRagEngineService.retrieve`

### `LocalRagEngineService.ensureIndex`
- **Kind:** method
- **File:** `frontend/src/app/core/rag/local-rag-engine.service.ts:57`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `opts`: `EnsureIndexOptions` — (optional) default={}
- **Returns:** `Promise<RagIndexStatus>`
- **Calls:** `Math.ceil()`, `Math.floor()`, `batch.map()`, `chunkComprehensiveRules()`, `chunks.slice()`, `firstValueFrom()`, `mergeChunksAndVectors()`, `new Date().toISOString()`, `opts.onProgress()`, `this.embeddings.embed()`, `this.embeddings.isReady()`, `this.indexProgress.set()`, `this.indexing.set()`, `this.lastIndexError.set()`, `this.rulesApi.getDocument()`, `this.rulesApi.getMetadata()`, `this.store.clearCorpus()`, `this.store.getCorpusMeta()`, `this.store.putChunks()`, `this.store.putCorpusMeta()`, `this.store.putVectors()`, `this.warmMemory()`, `vectors.push()`
- **Called by:** see module reverse index / flow diagrams

### `LocalRagEngineService.retrieve`
- **Kind:** method
- **File:** `frontend/src/app/core/rag/local-rag-engine.service.ts:162`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `query`: `RagQuery`
- **Returns:** `Promise<RagPassage[]>`
- **Calls:** `hybridRetrieve()`, `query.text.trim()`, `this.embeddings.embed()`, `this.embeddings.isReady()`, `this.indexStatus()`, `this.warmMemory()`
- **Called by:** see module reverse index / flow diagrams

### `LocalRagEngineService.warmMemory`
- **Kind:** method
- **File:** `frontend/src/app/core/rag/local-rag-engine.service.ts:196`
- **Export:** no
- **Visibility:** private
- **Parameters:**
  - `corpusId`: `CorpusId`
- **Returns:** `Promise<void>`
- **Calls:** `Promise.all()`, `mergeChunksAndVectors()`, `this.store.getCorpusMeta()`, `this.store.listChunks()`, `this.store.listVectors()`
- **Called by:** `LocalRagEngineService.ensureIndex`, `LocalRagEngineService.retrieve`

### `mergeChunksAndVectors`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/local-rag-engine.service.ts:226`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `chunks`: `StoredRagChunk[]`
  - `vectors`: `StoredRagVector[]`
- **Returns:** `HybridChunk[]`
- **Calls:** `byId.get()`, `merged.push()`, `vectors.map()`
- **Called by:** `LocalRagEngineService.ensureIndex`, `LocalRagEngineService.warmMemory`
