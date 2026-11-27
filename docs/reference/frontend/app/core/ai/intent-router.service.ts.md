# `frontend/src/app/core/ai/intent-router.service.ts`

Generated API reference. Symbols: **3**.

## Reverse call index (same-file)

- `buildClassifyPrompt` ← `IntentRouterService.classify`
- `classifyJsonSchema` ← `IntentRouterService.classify`
- `collectText` ← `IntentRouterService.classify`
- `generate` ← `IntentRouterService.classify`
- `isReady` ← `IntentRouterService.classify`
- `join` ← `collectText`
- `parseClassifyResult` ← `IntentRouterService.classify`
- `push` ← `collectText`
- `safeClassifyFallback` ← `IntentRouterService.classify`
- `toIntentResult` ← `IntentRouterService.classify`
- `trim` ← `collectText`
- `truncateText` ← `IntentRouterService.classify`

## Symbols

### `IntentRouterService`
- **Kind:** class
- **File:** `frontend/src/app/core/ai/intent-router.service.ts:22`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `@Injectable()`
- **Called by:** see module reverse index / flow diagrams

### `IntentRouterService.classify`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/intent-router.service.ts:26`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `input`: `{
    message: string;
    availableTools: string[];
    availableCorpora: string[];
    recentLocalHints?: string[];
  }`
- **Returns:** `Promise<IntentResult>`
- **Calls:** `buildClassifyPrompt()`, `classifyJsonSchema()`, `collectText()`, `parseClassifyResult()`, `safeClassifyFallback()`, `this.runtime.generate()`, `this.runtime.isReady()`, `toIntentResult()`, `truncateText()`
- **Called by:** see module reverse index / flow diagrams

### `collectText`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/intent-router.service.ts:79`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `iterable`: `AsyncIterable<GenerateEvent>`
- **Returns:** `Promise<string>`
- **Calls:** `parts.join('').trim()`, `parts.join()`, `parts.push()`
- **Called by:** `IntentRouterService.classify`
