# `frontend/src/app/core/bootstrap/app-bootstrap.service.ts`

Generated API reference. Symbols: **8**.

## Reverse call index (same-file)

- `action` ← `AppBootstrapService.runStep`
- `activeStepId` ← `AppBootstrapService.markActiveAsError`
- `ensureIndex` ← `AppBootstrapService.runPipeline`
- `ensureRemoteTools` ← `AppBootstrapService.runPipeline`
- `finally` ← `AppBootstrapService.start`
- `initialSteps` ← `AppBootstrapService.retry`, `AppBootstrapService.runPipeline`
- `lastIndexError` ← `AppBootstrapService.runPipeline`
- `loadDefaultChatModel` ← `AppBootstrapService.runPipeline`
- `loadDefaultEmbeddingModel` ← `AppBootstrapService.runPipeline`
- `map` ← `AppBootstrapService.patchStep`, `initialSteps`
- `markActiveAsError` ← `AppBootstrapService.runPipeline`
- `patchStep` ← `AppBootstrapService.markActiveAsError`, `AppBootstrapService.runStep`
- `phase` ← `AppBootstrapService.start`
- `refreshWebGpu` ← `AppBootstrapService.runPipeline`
- `resolve` ← `AppBootstrapService.start`
- `runPipeline` ← `AppBootstrapService.start`
- `runStep` ← `AppBootstrapService.runPipeline`
- `set` ← `AppBootstrapService.retry`, `AppBootstrapService.runPipeline`, `AppBootstrapService.runStep`
- `start` ← `AppBootstrapService.retry`
- `statusText` ← `AppBootstrapService.runPipeline`
- `update` ← `AppBootstrapService.patchStep`
- `webGpuInfo` ← `AppBootstrapService.runPipeline`

## Symbols

### `initialSteps`
- **Kind:** function
- **File:** `frontend/src/app/core/bootstrap/app-bootstrap.service.ts:14`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `BootstrapStep[]`
- **Calls:** `BOOTSTRAP_STEP_DEFS.map()`
- **Called by:** `AppBootstrapService.retry`, `AppBootstrapService.runPipeline`

### `AppBootstrapService`
- **Kind:** class
- **File:** `frontend/src/app/core/bootstrap/app-bootstrap.service.ts:22`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `@Injectable()`
- **Called by:** see module reverse index / flow diagrams

### `AppBootstrapService.start`
- **Kind:** method
- **File:** `frontend/src/app/core/bootstrap/app-bootstrap.service.ts:54`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `Promise<void>`
- **Calls:** `Promise.resolve()`, `this.phase()`, `this.runPipeline()`, `this.runPipeline().finally()`
- **Called by:** `AppBootstrapService.retry`

### `AppBootstrapService.retry`
- **Kind:** method
- **File:** `frontend/src/app/core/bootstrap/app-bootstrap.service.ts:70`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `Promise<void>`
- **Calls:** `initialSteps()`, `this.activeStepId.set()`, `this.lastError.set()`, `this.phase.set()`, `this.start()`, `this.statusText.set()`, `this.steps.set()`
- **Called by:** see module reverse index / flow diagrams

### `AppBootstrapService.runPipeline`
- **Kind:** method
- **File:** `frontend/src/app/core/bootstrap/app-bootstrap.service.ts:80`
- **Export:** no
- **Visibility:** private
- **Parameters:** *(none)*
- **Returns:** `Promise<void>`
- **Calls:** `initialSteps()`, `this.activeStepId.set()`, `this.discovery.ensureRemoteTools()`, `this.lastError.set()`, `this.markActiveAsError()`, `this.models.loadDefaultChatModel()`, `this.models.loadDefaultEmbeddingModel()`, `this.models.refreshWebGpu()`, `this.models.statusText()`, `this.models.webGpuInfo()`, `this.phase.set()`, `this.rag.ensureIndex()`, `this.rag.lastIndexError()`, `this.runStep()`, `this.statusText.set()`, `this.steps.set()`
- **Called by:** `AppBootstrapService.start`

### `AppBootstrapService.runStep`
- **Kind:** method
- **File:** `frontend/src/app/core/bootstrap/app-bootstrap.service.ts:142`
- **Export:** no
- **Visibility:** private
- **Parameters:**
  - `id`: `BootstrapStepId`
  - `action`: `() => Promise<void>`
- **Returns:** `Promise<void>`
- **Calls:** `action()`, `this.activeStepId.set()`, `this.patchStep()`
- **Called by:** `AppBootstrapService.runPipeline`

### `AppBootstrapService.patchStep`
- **Kind:** method
- **File:** `frontend/src/app/core/bootstrap/app-bootstrap.service.ts:152`
- **Export:** no
- **Visibility:** private
- **Parameters:**
  - `id`: `BootstrapStepId`
  - `status`: `BootstrapStep['status']`
- **Returns:** `void`
- **Calls:** `list.map()`, `this.steps.update()`
- **Called by:** `AppBootstrapService.runStep`, `AppBootstrapService.markActiveAsError`

### `AppBootstrapService.markActiveAsError`
- **Kind:** method
- **File:** `frontend/src/app/core/bootstrap/app-bootstrap.service.ts:158`
- **Export:** no
- **Visibility:** private
- **Parameters:** *(none)*
- **Returns:** `void`
- **Calls:** `this.activeStepId()`, `this.patchStep()`
- **Called by:** `AppBootstrapService.runPipeline`
