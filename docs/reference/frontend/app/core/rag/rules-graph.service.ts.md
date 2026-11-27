# `frontend/src/app/core/rag/rules-graph.service.ts`

Generated API reference. Symbols: **4**.

## Reverse call index (same-file)

- `firstValueFrom` ← `RulesGraphService.ensureLoaded`
- `getRulesGraph` ← `RulesGraphService.ensureLoaded`
- `then` ← `RulesGraphService.ensureLoaded`

## Symbols

### `RulesGraphService`
- **Kind:** class
- **File:** `frontend/src/app/core/rag/rules-graph.service.ts:7`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `@Injectable({ providedIn: 'root' })`
- **Called by:** see module reverse index / flow diagrams

### `RulesGraphService.ensureLoaded`
- **Kind:** method
- **File:** `frontend/src/app/core/rag/rules-graph.service.ts:13`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `force`: `boolean` — (optional) default=false
- **Returns:** `Promise<RulesGraphDocument>`
- **Calls:** `firstValueFrom()`, `firstValueFrom(this.api.getRulesGraph()).then()`, `this.api.getRulesGraph()`
- **Called by:** see module reverse index / flow diagrams

### `RulesGraphService.peek`
- **Kind:** method
- **File:** `frontend/src/app/core/rag/rules-graph.service.ts:28`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `RulesGraphDocument | null`
- **Calls:** *(none in body)*
- **Called by:** see module reverse index / flow diagrams

### `RulesGraphService.clear`
- **Kind:** method
- **File:** `frontend/src/app/core/rag/rules-graph.service.ts:32`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `void`
- **Calls:** *(none in body)*
- **Called by:** see module reverse index / flow diagrams
