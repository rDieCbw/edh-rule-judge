# `frontend/src/app/core/mcp/tool-executor.service.ts`

Generated API reference. Symbols: **3**.

## Reverse call index (same-file)

- `callTool` ← `ToolExecutorService.execute`
- `executeLocal` ← `ToolExecutorService.execute`
- `executeSearchLocalRules` ← `ToolExecutorService.executeLocal`
- `get` ← `ToolExecutorService.execute`
- `isAllowedToolName` ← `ToolExecutorService.execute`
- `validateToolArgs` ← `ToolExecutorService.execute`

## Symbols

### `ToolExecutorService`
- **Kind:** class
- **File:** `frontend/src/app/core/mcp/tool-executor.service.ts:13`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `@Injectable()`
- **Called by:** see module reverse index / flow diagrams

### `ToolExecutorService.execute`
- **Kind:** method
- **File:** `frontend/src/app/core/mcp/tool-executor.service.ts:19`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `name`: `string`
  - `args`: `Record<string, unknown>`
- **Returns:** `Promise<McpToolCallResult>`
- **Calls:** `isAllowedToolName()`, `this.executeLocal()`, `this.mcp.callTool()`, `this.registry.get()`, `validateToolArgs()`
- **Called by:** see module reverse index / flow diagrams

### `ToolExecutorService.executeLocal`
- **Kind:** method
- **File:** `frontend/src/app/core/mcp/tool-executor.service.ts:50`
- **Export:** no
- **Visibility:** private
- **Parameters:**
  - `name`: `string`
  - `args`: `Record<string, unknown>`
- **Returns:** `Promise<McpToolCallResult>`
- **Calls:** `executeSearchLocalRules()`
- **Called by:** `ToolExecutorService.execute`
