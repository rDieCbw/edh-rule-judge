# `frontend/src/app/core/mcp/contracts.ts`

Generated API reference. Symbols: **12**.

## Reverse call index (same-file)

*(no intra-file calls recorded)*

## Symbols

### `McpToolCallResult`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/mcp/contracts.ts:3`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  ok: boolean;
  structuredContent?: unknown;
  errorMessage?: string;
}`
- **Called by:** see module reverse index / flow diagrams

### `McpResource`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/mcp/contracts.ts:9`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  uri: string;
  name?: string;
  description?: string;
  mimeType?: string;
}`
- **Called by:** see module reverse index / flow diagrams

### `McpResourceContents`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/mcp/contracts.ts:16`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  uri: string;
  mimeType?: string;
  text?: string;
}`
- **Called by:** see module reverse index / flow diagrams

### `McpClientPort`
- **Kind:** interface
- **File:** `frontend/src/app/core/mcp/contracts.ts:22`
- **Export:** yes
- **Visibility:** public
- **Called by:** see module reverse index / flow diagrams

### `McpClientPort.listTools`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/mcp/contracts.ts:23`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `Promise<ToolDescriptor[]>`
- **Called by:** see module reverse index / flow diagrams

### `McpClientPort.callTool`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/mcp/contracts.ts:24`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `name`: `string`
  - `args`: `Record<string, unknown>`
- **Returns:** `Promise<McpToolCallResult>`
- **Called by:** see module reverse index / flow diagrams

### `McpClientPort.listResources`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/mcp/contracts.ts:28`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `Promise<McpResource[]>`
- **Called by:** see module reverse index / flow diagrams

### `McpClientPort.readResource`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/mcp/contracts.ts:29`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `uri`: `string`
- **Returns:** `Promise<McpResourceContents[]>`
- **Called by:** see module reverse index / flow diagrams

### `ToolRegistryPort`
- **Kind:** interface
- **File:** `frontend/src/app/core/mcp/contracts.ts:32`
- **Export:** yes
- **Visibility:** public
- **Called by:** see module reverse index / flow diagrams

### `ToolRegistryPort.list`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/mcp/contracts.ts:33`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `filter`: `{ domain?: Domain }` — (optional)
- **Returns:** `ToolDescriptor[]`
- **Called by:** see module reverse index / flow diagrams

### `ToolRegistryPort.get`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/mcp/contracts.ts:34`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `name`: `string`
- **Returns:** `ToolDescriptor | undefined`
- **Called by:** see module reverse index / flow diagrams

### `ToolRegistryPort.syncFromMcp`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/mcp/contracts.ts:35`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `remoteTools`: `ToolDescriptor[]`
- **Returns:** `void`
- **Called by:** see module reverse index / flow diagrams
