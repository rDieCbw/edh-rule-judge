# `frontend/src/app/core/mcp/tool-registry.service.ts`

Generated API reference. Symbols: **4**.

## Reverse call index (same-file)

- `filter` ← `ToolRegistryService.list`, `ToolRegistryService.syncFromMcp`
- `find` ← `ToolRegistryService.get`
- `includes` ← `ToolRegistryService.list`
- `isAllowedToolName` ← `ToolRegistryService.get`, `ToolRegistryService.list`, `ToolRegistryService.syncFromMcp`
- `list` ← `ToolRegistryService.get`
- `map` ← `ToolRegistryService.syncFromMcp`

## Symbols

### `ToolRegistryService`
- **Kind:** class
- **File:** `frontend/src/app/core/mcp/tool-registry.service.ts:10`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `@Injectable()`
- **Called by:** see module reverse index / flow diagrams

### `ToolRegistryService.list`
- **Kind:** method
- **File:** `frontend/src/app/core/mcp/tool-registry.service.ts:15`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `filter`: `{ domain?: Domain }` — (optional)
- **Returns:** `ToolDescriptor[]`
- **Calls:** `[...this.localTools, ...this.remoteTools].filter()`, `all.filter()`, `isAllowedToolName()`, `tool.domains.includes()`
- **Called by:** `ToolRegistryService.get`

### `ToolRegistryService.get`
- **Kind:** method
- **File:** `frontend/src/app/core/mcp/tool-registry.service.ts:25`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `name`: `string`
- **Returns:** `ToolDescriptor | undefined`
- **Calls:** `isAllowedToolName()`, `this.list()`, `this.list().find()`
- **Called by:** see module reverse index / flow diagrams

### `ToolRegistryService.syncFromMcp`
- **Kind:** method
- **File:** `frontend/src/app/core/mcp/tool-registry.service.ts:32`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `remoteTools`: `ToolDescriptor[]`
- **Returns:** `void`
- **Calls:** `isAllowedToolName()`, `remoteTools
      .filter((tool) => isAllowedToolName(tool.name) && tool.source === 'remote')
      .map()`, `remoteTools
      .filter()`
- **Called by:** see module reverse index / flow diagrams
