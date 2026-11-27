# `frontend/src/app/core/ai/ai-runtime.service.ts`

Generated API reference. Symbols: **11**.

## Reverse call index (same-file)

- `create` ← `AIRuntimeService.generate`
- `CreateWebWorkerMLCEngine` ← `AIRuntimeService.defaultEngineFactory`
- `defaultEngineFactory` ← `AIRuntimeService.initialize`
- `factory` ← `AIRuntimeService.initialize`
- `getCatalogEntry` ← `AIRuntimeService.generate`
- `map` ← `toWebLlmTools`
- `terminate` ← `AIRuntimeService.initialize`, `AIRuntimeService.unload`
- `toOpenAiChatMessages` ← `AIRuntimeService.generate`
- `toWebLlmTools` ← `AIRuntimeService.generate`
- `unload` ← `AIRuntimeService.initialize`, `AIRuntimeService.unload`

## Symbols

### `WebLlmModule`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/ai-runtime.service.ts:18`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  CreateWebWorkerMLCEngine: (
    worker: Worker,
    modelId: string,
    engineConfig?: { initProgressCallback?: InitProgressCallback },
  ) => Promise<MLCEngineInterface>;
}`
- **Called by:** see module reverse index / flow diagrams

### `AiRuntimeEngineFactory`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/ai-runtime.service.ts:26`
- **Export:** yes
- **Visibility:** public
- **Returns:** `(
  worker: Worker,
  modelId: string,
  initProgressCallback?: InitProgressCallback,
) => Promise<MLCEngineInterface>`
- **Called by:** see module reverse index / flow diagrams

### `AIRuntimeService`
- **Kind:** class
- **File:** `frontend/src/app/core/ai/ai-runtime.service.ts:32`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `@Injectable()`
- **Called by:** see module reverse index / flow diagrams

### `AIRuntimeService.setEngineFactory`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/ai-runtime.service.ts:40`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `factory`: `AiRuntimeEngineFactory | null`
- **Returns:** `void`
- **Calls:** *(none in body)*
- **Called by:** see module reverse index / flow diagrams

### `AIRuntimeService.isReady`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/ai-runtime.service.ts:44`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `boolean`
- **Calls:** *(none in body)*
- **Called by:** see module reverse index / flow diagrams

### `AIRuntimeService.getLoadedModelId`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/ai-runtime.service.ts:48`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `string | null`
- **Calls:** *(none in body)*
- **Called by:** see module reverse index / flow diagrams

### `AIRuntimeService.initialize`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/ai-runtime.service.ts:52`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `modelId`: `string`
  - `initProgressCallback`: `InitProgressCallback` — (optional)
- **Returns:** `Promise<void>`
- **Calls:** `factory()`, `this.defaultEngineFactory()`, `this.unload()`, `worker.terminate()`
- **Called by:** see module reverse index / flow diagrams

### `AIRuntimeService.generate`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/ai-runtime.service.ts:78`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `req`: `GenerateRequest`
- **Returns:** `AsyncIterable<GenerateEvent>`
- **Calls:** `getCatalogEntry()`, `this.engine.chat.completions.create()`, `toOpenAiChatMessages()`, `toWebLlmTools()`
- **Called by:** see module reverse index / flow diagrams

### `AIRuntimeService.unload`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/ai-runtime.service.ts:176`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `Promise<void>`
- **Calls:** `this.engine.unload()`, `this.worker.terminate()`
- **Called by:** `AIRuntimeService.initialize`, `AIRuntimeService.unload`

### `AIRuntimeService.defaultEngineFactory`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/ai-runtime.service.ts:192`
- **Export:** no
- **Visibility:** private
- **Parameters:** *(none)*
- **Returns:** `Promise<AiRuntimeEngineFactory>`
- **Calls:** `webllm.CreateWebWorkerMLCEngine()`
- **Called by:** `AIRuntimeService.initialize`

### `toWebLlmTools`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/ai-runtime.service.ts:201`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `tools`: `ToolDescriptor[]`
- **Returns:** `ChatCompletionTool[]`
- **Calls:** `tools.map()`
- **Called by:** `AIRuntimeService.generate`
