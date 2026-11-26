# `frontend/src/app/core/mcp/tool-discovery.service.ts`

Generated API reference. Symbols: **3**.

## Reverse call index (same-file)

- `discover` ← `ToolDiscoveryService.ensureRemoteTools`
- `listTools` ← `ToolDiscoveryService.discover`
- `syncFromMcp` ← `ToolDiscoveryService.discover`

## Symbols

### `ToolDiscoveryService`
- **Kind:** class
- **File:** `frontend/src/app/core/mcp/tool-discovery.service.ts:5`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `@Injectable()`
- **Called by:** see module reverse index / flow diagrams

### `ToolDiscoveryService.ensureRemoteTools`
- **Kind:** method
- **File:** `frontend/src/app/core/mcp/tool-discovery.service.ts:13`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `force`: `boolean` — (optional) default=false
- **Returns:** `Promise<void>`
- **Calls:** `this.discover()`
- **Called by:** see module reverse index / flow diagrams

### `ToolDiscoveryService.discover`
- **Kind:** method
- **File:** `frontend/src/app/core/mcp/tool-discovery.service.ts:23`
- **Export:** no
- **Visibility:** private
- **Parameters:** *(none)*
- **Returns:** `Promise<void>`
- **Calls:** `this.mcp.listTools()`, `this.registry.syncFromMcp()`
- **Called by:** `ToolDiscoveryService.ensureRemoteTools`
