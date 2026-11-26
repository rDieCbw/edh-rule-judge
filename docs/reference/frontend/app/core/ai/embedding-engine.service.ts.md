# `frontend/src/app/core/ai/embedding-engine.service.ts`

Generated API reference. Symbols: **12**.

## Reverse call index (same-file)

- `defaultPipelineFactory` ← `EmbeddingEngineService.initialize`
- `detectWebGpu` ← `EmbeddingEngineService.initialize`
- `dispose` ← `EmbeddingEngineService.initialize`
- `factory` ← `EmbeddingEngineService.initialize`
- `pipeline` ← `EmbeddingEngineService.defaultPipelineFactory`, `EmbeddingEngineService.embed`
- `tolist` ← `EmbeddingEngineService.embed`

## Symbols

### `FeatureExtractionPipeline`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/embedding-engine.service.ts:7`
- **Export:** no
- **Visibility:** public
- **Returns:** `(
  texts: string[],
  options: { pooling: 'mean'; normalize: boolean },
) => Promise<{ tolist: () => number[][] }>`
- **Called by:** see module reverse index / flow diagrams

### `TransformersModule`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/embedding-engine.service.ts:12`
- **Export:** no
- **Visibility:** public
- **Returns:** `{
  pipeline: (
    task: 'feature-extraction',
    model: string,
    options: { device: 'webgpu' | 'wasm'; dtype?: string },
  ) => Promise<FeatureExtractionPipeline>;
}`
- **Called by:** see module reverse index / flow diagrams

### `EmbeddingPipelineFactory`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/embedding-engine.service.ts:20`
- **Export:** yes
- **Visibility:** public
- **Returns:** `(
  modelId: string,
  device: 'webgpu' | 'wasm',
) => Promise<FeatureExtractionPipeline>`
- **Called by:** see module reverse index / flow diagrams

### `EmbeddingEngineService`
- **Kind:** class
- **File:** `frontend/src/app/core/ai/embedding-engine.service.ts:25`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `@Injectable()`
- **Called by:** see module reverse index / flow diagrams

### `EmbeddingEngineService.setPipelineFactory`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/embedding-engine.service.ts:32`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `factory`: `EmbeddingPipelineFactory | null`
- **Returns:** `void`
- **Calls:** *(none in body)*
- **Called by:** see module reverse index / flow diagrams

### `EmbeddingEngineService.isReady`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/embedding-engine.service.ts:36`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `boolean`
- **Calls:** *(none in body)*
- **Called by:** see module reverse index / flow diagrams

### `EmbeddingEngineService.getLoadedModelId`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/embedding-engine.service.ts:40`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `string | null`
- **Calls:** *(none in body)*
- **Called by:** see module reverse index / flow diagrams

### `EmbeddingEngineService.getDevice`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/embedding-engine.service.ts:44`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `'webgpu' | 'wasm' | null`
- **Calls:** *(none in body)*
- **Called by:** see module reverse index / flow diagrams

### `EmbeddingEngineService.initialize`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/embedding-engine.service.ts:48`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `modelId`: `string` — (optional) default=EMBEDDING_MODEL_ID
- **Returns:** `Promise<void>`
- **Calls:** `detectWebGpu()`, `factory()`, `this.defaultPipelineFactory()`, `this.dispose()`
- **Called by:** see module reverse index / flow diagrams

### `EmbeddingEngineService.embed`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/embedding-engine.service.ts:61`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `texts`: `string[]`
- **Returns:** `Promise<number[][]>`
- **Calls:** `output.tolist()`, `this.pipeline()`
- **Called by:** see module reverse index / flow diagrams

### `EmbeddingEngineService.dispose`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/embedding-engine.service.ts:72`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `Promise<void>`
- **Calls:** *(none in body)*
- **Called by:** `EmbeddingEngineService.initialize`

### `EmbeddingEngineService.defaultPipelineFactory`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/embedding-engine.service.ts:78`
- **Export:** no
- **Visibility:** private
- **Parameters:** *(none)*
- **Returns:** `Promise<EmbeddingPipelineFactory>`
- **Calls:** `transformers.pipeline()`
- **Called by:** `EmbeddingEngineService.initialize`
