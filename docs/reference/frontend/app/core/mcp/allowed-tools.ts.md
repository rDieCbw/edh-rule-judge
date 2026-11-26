# `frontend/src/app/core/mcp/allowed-tools.ts`

Generated API reference. Symbols: **3**.

## Reverse call index (same-file)

- `has` ← `isAllowedToolName`

## Symbols

### `AllowedToolName`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/mcp/allowed-tools.ts:17`
- **Export:** yes
- **Visibility:** public
- **Returns:** `(typeof ALLOWED_TOOL_NAMES)[number]`
- **Called by:** see module reverse index / flow diagrams

### `isAllowedToolName`
- **Kind:** function
- **File:** `frontend/src/app/core/mcp/allowed-tools.ts:23`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `name`: `string`
- **Returns:** `boolean`
- **Calls:** `ALLOWED_TOOL_NAME_SET.has()`
- **Called by:** see module reverse index / flow diagrams

### `domainsForRemoteTool`
- **Kind:** function
- **File:** `frontend/src/app/core/mcp/allowed-tools.ts:39`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `name`: `string`
- **Returns:** `Domain[]`
- **Calls:** *(none in body)*
- **Called by:** see module reverse index / flow diagrams
