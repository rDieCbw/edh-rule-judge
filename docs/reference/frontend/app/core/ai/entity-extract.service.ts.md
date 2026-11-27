# `frontend/src/app/core/ai/entity-extract.service.ts`

Generated API reference. Symbols: **3**.

## Reverse call index (same-file)

- `buildEntityExtractPrompt` ← `EntityExtractService.extract`
- `collectText` ← `EntityExtractService.extract`
- `emptyEntityExtract` ← `EntityExtractService.extract`
- `entityExtractJsonSchema` ← `EntityExtractService.extract`
- `filter` ← `EntityExtractService.extract`
- `generate` ← `EntityExtractService.extract`
- `includes` ← `EntityExtractService.extract`
- `isReady` ← `EntityExtractService.extract`
- `join` ← `collectText`
- `parseEntityExtractResult` ← `EntityExtractService.extract`
- `planResearchCalls` ← `EntityExtractService.extract`
- `push` ← `collectText`
- `trim` ← `collectText`
- `truncateText` ← `EntityExtractService.extract`

## Symbols

### `EntityExtractService`
- **Kind:** class
- **File:** `frontend/src/app/core/ai/entity-extract.service.ts:29`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `@Injectable()`
- **Called by:** see module reverse index / flow diagrams

### `EntityExtractService.extract`
- **Kind:** method
- **File:** `frontend/src/app/core/ai/entity-extract.service.ts:33`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `input`: `{
    message: string;
    languageCode: string;
    availableTools: string[];
  }`
- **Returns:** `Promise<EntityExtractPayload & { rawJsonPreview?: string }>`
- **Calls:** `(RESEARCH_TOOL_NAMES as readonly string[]).includes()`, `buildEntityExtractPrompt()`, `collectText()`, `emptyEntityExtract()`, `entityExtractJsonSchema()`, `input.availableTools.filter()`, `input.availableTools.includes()`, `parseEntityExtractResult()`, `planResearchCalls()`, `planned.researchCalls.filter()`, `this.runtime.generate()`, `this.runtime.isReady()`, `truncateText()`
- **Called by:** see module reverse index / flow diagrams

### `collectText`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/entity-extract.service.ts:95`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `iterable`: `AsyncIterable<GenerateEvent>`
- **Returns:** `Promise<string>`
- **Calls:** `parts.join('').trim()`, `parts.join()`, `parts.push()`
- **Called by:** `EntityExtractService.extract`
