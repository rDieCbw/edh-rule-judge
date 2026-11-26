# `frontend/src/app/core/mcp/mcp-client.service.ts`

Generated API reference. Symbols: **12**.

## Reverse call index (same-file)

- `callTool` ← `McpClientService.callTool`
- `close` ← `McpClientService.connect`
- `closeSession` ← `McpClientService.close`
- `connect` ← `McpClientService.connect`, `McpClientService.ensureConnected`
- `domainsForRemoteTool` ← `McpClientService.toDescriptor`
- `ensureConnected` ← `McpClientService.callTool`, `McpClientService.listResources`, `McpClientService.listTools`, `McpClientService.readResource`
- `extractText` ← `McpClientService.callTool`
- `filter` ← `McpClientService.listTools`, `extractText`
- `isAllowedToolName` ← `McpClientService.callTool`, `McpClientService.listTools`
- `isArray` ← `extractText`
- `join` ← `extractText`
- `listResources` ← `McpClientService.listResources`
- `listTools` ← `McpClientService.listTools`
- `map` ← `McpClientService.listResources`, `McpClientService.listTools`, `McpClientService.readResource`, `extractText`
- `readResource` ← `McpClientService.readResource`
- `sdkFactory` ← `McpClientService.connect`
- `String` ← `extractText`
- `terminateSession` ← `McpClientService.connect`
- `toDescriptor` ← `McpClientService.listTools`

## Symbols

### `McpSdkFactory`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/mcp/mcp-client.service.ts:19`
- **Export:** yes
- **Visibility:** public
- **Returns:** `() => Promise<{
  client: Client;
  close: () => Promise<void>;
}>`
- **Called by:** see module reverse index / flow diagrams

### `McpClientService`
- **Kind:** class
- **File:** `frontend/src/app/core/mcp/mcp-client.service.ts:24`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `@Injectable()`
- **Called by:** see module reverse index / flow diagrams

### `McpClientService.setSdkFactory`
- **Kind:** method
- **File:** `frontend/src/app/core/mcp/mcp-client.service.ts:32`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `factory`: `McpSdkFactory | null`
- **Returns:** `void`
- **Calls:** *(none in body)*
- **Called by:** see module reverse index / flow diagrams

### `McpClientService.listTools`
- **Kind:** method
- **File:** `frontend/src/app/core/mcp/mcp-client.service.ts:36`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `Promise<ToolDescriptor[]>`
- **Calls:** `(listed.tools ?? [])
      .filter((tool) => isAllowedToolName(tool.name))
      .map()`, `(listed.tools ?? [])
      .filter()`, `client.listTools()`, `isAllowedToolName()`, `this.ensureConnected()`, `this.toDescriptor()`
- **Called by:** `McpClientService.listTools`

### `McpClientService.callTool`
- **Kind:** method
- **File:** `frontend/src/app/core/mcp/mcp-client.service.ts:44`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `name`: `string`
  - `args`: `Record<string, unknown>`
- **Returns:** `Promise<McpToolCallResult>`
- **Calls:** `client.callTool()`, `extractText()`, `isAllowedToolName()`, `this.ensureConnected()`
- **Called by:** `McpClientService.callTool`

### `McpClientService.listResources`
- **Kind:** method
- **File:** `frontend/src/app/core/mcp/mcp-client.service.ts:86`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `Promise<McpResource[]>`
- **Calls:** `(listed.resources ?? []).map()`, `client.listResources()`, `this.ensureConnected()`
- **Called by:** `McpClientService.listResources`

### `McpClientService.readResource`
- **Kind:** method
- **File:** `frontend/src/app/core/mcp/mcp-client.service.ts:97`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `uri`: `string`
- **Returns:** `Promise<McpResourceContents[]>`
- **Calls:** `(result.contents ?? []).map()`, `client.readResource()`, `this.ensureConnected()`
- **Called by:** `McpClientService.readResource`

### `McpClientService.close`
- **Kind:** method
- **File:** `frontend/src/app/core/mcp/mcp-client.service.ts:107`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `Promise<void>`
- **Calls:** `this.closeSession()`
- **Called by:** `McpClientService.connect`

### `McpClientService.ensureConnected`
- **Kind:** method
- **File:** `frontend/src/app/core/mcp/mcp-client.service.ts:116`
- **Export:** no
- **Visibility:** private
- **Parameters:** *(none)*
- **Returns:** `Promise<Client>`
- **Calls:** `this.connect()`
- **Called by:** `McpClientService.listTools`, `McpClientService.callTool`, `McpClientService.listResources`, `McpClientService.readResource`

### `McpClientService.connect`
- **Kind:** method
- **File:** `frontend/src/app/core/mcp/mcp-client.service.ts:131`
- **Export:** no
- **Visibility:** private
- **Parameters:** *(none)*
- **Returns:** `Promise<Client>`
- **Calls:** `client.close()`, `client.connect()`, `this.sdkFactory()`, `transport.terminateSession()`
- **Called by:** `McpClientService.ensureConnected`, `McpClientService.connect`

### `McpClientService.toDescriptor`
- **Kind:** method
- **File:** `frontend/src/app/core/mcp/mcp-client.service.ts:158`
- **Export:** no
- **Visibility:** private
- **Parameters:**
  - `tool`: `{
    name: string;
    description?: string;
    inputSchema?: object;
  }`
- **Returns:** `ToolDescriptor`
- **Calls:** `domainsForRemoteTool()`
- **Called by:** `McpClientService.listTools`

### `extractText`
- **Kind:** function
- **File:** `frontend/src/app/core/mcp/mcp-client.service.ts:175`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `content`: `unknown`
- **Returns:** `string`
- **Calls:** `Array.isArray()`, `String()`, `content
    .map((part) => {
      if (
        part &&
        typeof part === 'object' &&
        'type' in part &&
        (part as { type: string }).type === 'text' &&
        'text' in part
      ) {
        return String((part as { text: string }).text);
      }
      return '';
    })
    .filter()`, `content
    .map((part) => {
      if (
        part &&
        typeof part === 'object' &&
        'type' in part &&
        (part as { type: string }).type === 'text' &&
        'text' in part
      ) {
        return String((part as { text: string }).text);
      }
      return '';
    })
    .filter(Boolean)
    .join()`, `content
    .map()`
- **Called by:** `McpClientService.callTool`
