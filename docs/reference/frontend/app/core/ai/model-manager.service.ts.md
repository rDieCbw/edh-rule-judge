# `frontend/src/app/core/ai/model-manager.service.ts`

Generated API reference. Symbols: **14**.

## Reverse call index (same-file)

- `detectWebGpu` ← `ModelManagerService.refreshWebGpu`
- `dispose` ← `ModelManagerService.disposeAll`
- `ensureReady` ← `ModelManagerService.loadDefaultChatModel`, `ModelManagerService.loadDefaultEmbeddingModel`
- `fail` ← `ModelManagerService.ensureReady`
- `get` ← `ModelManagerService.getStatus`
- `getCatalogEntry` ← `ModelManagerService.ensureReady`
- `getDevice` ← `ModelManagerService.loadEmbedding`
- `getStatus` ← `ModelManagerService.patchStatus`
- `initialize` ← `ModelManagerService.loadChat`, `ModelManagerService.loadEmbedding`
- `keys` ← `ModelManagerService.disposeAll`
- `loadChat` ← `ModelManagerService.ensureReady`
- `loadEmbedding` ← `ModelManagerService.ensureReady`
- `patchStatus` ← `ModelManagerService.loadChat`, `ModelManagerService.loadEmbedding`
- `refreshWebGpu` ← `ModelManagerService.ensureReady`
- `set` ← `ModelManagerService.constructor`, `ModelManagerService.disposeAll`, `ModelManagerService.ensureReady`, `ModelManagerService.fail`, `ModelManagerService.loadChat`, `ModelManagerService.loadEmbedding`, `ModelManagerService.patchStatus`, `ModelManagerService.refreshWebGpu`
- `some` ← `ModelManagerService.ensureReady`
- `unload` ← `ModelManagerService.disposeAll`
- `webGpuInfo` ← `ModelManagerService.ensureReady`

## Symbols

### `ModelManagerPhase`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/model-manager.service.ts:19`
- **Export:** yes
- **Visibility:** public
- **Returns:** `| 'idle'
  | 'checking'
  | 'downloading'
  | 'loading'
  | 'ready'
  | 'error'`
- **Called by:** see module reverse index / flow diagrams

### `ModelManagerService`
- **Kind:** class
- **File:** `frontend/src/app/core/ai/model-manager.service.ts:27`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `@Injectable()`
- **Called by:** see module reverse index / flow diagrams

### `ModelManagerService.constructor`
- **Kind:** constructor
- **File:** `frontend/src/app/core/ai/model-manager.service.ts:41`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `unknown`
- **Calls:** `this.statuses.set()`
- **Called by:** see module reverse index / flow diagrams

### `ModelManagerService.listCatalog`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/model-manager.service.ts:51`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `ModelCatalogEntry[]`
- **Calls:** *(none in body)*
- **Called by:** see module reverse index / flow diagrams

### `ModelManagerService.getStatus`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/model-manager.service.ts:55`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `modelId`: `string`
- **Returns:** `ModelInstallStatus`
- **Calls:** `this.statuses.get()`
- **Called by:** `ModelManagerService.patchStatus`

### `ModelManagerService.refreshWebGpu`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/model-manager.service.ts:65`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `Promise<boolean>`
- **Calls:** `detectWebGpu()`, `this.webGpuInfo.set()`, `this.webGpuOk.set()`
- **Called by:** `ModelManagerService.ensureReady`

### `ModelManagerService.ensureReady`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/model-manager.service.ts:72`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `modelIds`: `string[]`
- **Returns:** `Promise<void>`
- **Calls:** `getCatalogEntry()`, `this.fail()`, `this.lastError.set()`, `this.loadChat()`, `this.loadEmbedding()`, `this.overallProgress.set()`, `this.phase.set()`, `this.refreshWebGpu()`, `this.statusText.set()`, `this.webGpuInfo()`, `uniqueIds.some()`
- **Called by:** `ModelManagerService.loadDefaultChatModel`, `ModelManagerService.loadDefaultEmbeddingModel`

### `ModelManagerService.loadDefaultChatModel`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/model-manager.service.ts:122`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `Promise<void>`
- **Calls:** `this.ensureReady()`
- **Called by:** see module reverse index / flow diagrams

### `ModelManagerService.loadDefaultEmbeddingModel`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/model-manager.service.ts:126`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `Promise<void>`
- **Calls:** `this.ensureReady()`
- **Called by:** see module reverse index / flow diagrams

### `ModelManagerService.disposeAll`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/model-manager.service.ts:130`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `Promise<void>`
- **Calls:** `this.embeddings.dispose()`, `this.lastError.set()`, `this.overallProgress.set()`, `this.phase.set()`, `this.runtime.unload()`, `this.statusText.set()`, `this.statuses.keys()`, `this.statuses.set()`
- **Called by:** see module reverse index / flow diagrams

### `ModelManagerService.loadChat`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/model-manager.service.ts:146`
- **Export:** no
- **Visibility:** private
- **Parameters:**
  - `modelId`: `string`
- **Returns:** `Promise<void>`
- **Calls:** `this.overallProgress.set()`, `this.patchStatus()`, `this.phase.set()`, `this.runtime.initialize()`, `this.statusText.set()`
- **Called by:** `ModelManagerService.ensureReady`

### `ModelManagerService.loadEmbedding`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/model-manager.service.ts:166`
- **Export:** no
- **Visibility:** private
- **Parameters:**
  - `modelId`: `string`
- **Returns:** `Promise<void>`
- **Calls:** `this.embeddings.getDevice()`, `this.embeddings.initialize()`, `this.overallProgress.set()`, `this.patchStatus()`, `this.phase.set()`, `this.statusText.set()`
- **Called by:** `ModelManagerService.ensureReady`

### `ModelManagerService.patchStatus`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/model-manager.service.ts:181`
- **Export:** no
- **Visibility:** private
- **Parameters:**
  - `modelId`: `string`
  - `patch`: `Partial<Omit<ModelInstallStatus, 'modelId'>>`
- **Returns:** `void`
- **Calls:** `this.getStatus()`, `this.statuses.set()`
- **Called by:** `ModelManagerService.loadChat`, `ModelManagerService.loadEmbedding`

### `ModelManagerService.fail`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/model-manager.service.ts:189`
- **Export:** no
- **Visibility:** private
- **Parameters:**
  - `message`: `string`
- **Returns:** `void`
- **Calls:** `this.lastError.set()`, `this.phase.set()`, `this.statusText.set()`
- **Called by:** `ModelManagerService.ensureReady`
