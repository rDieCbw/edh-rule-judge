# `frontend/src/app/core/mcp/validate-tool-args.ts`

Generated API reference. Symbols: **6**.

## Reverse call index (same-file)

- `entries` ← `validateNode`
- `forEach` ← `validateNode`
- `includes` ← `validateNode`
- `isArray` ← `matchesType`, `normalizeTypes`, `validateNode`
- `isFinite` ← `matchesType`
- `isInteger` ← `matchesType`
- `join` ← `validateNode`
- `keys` ← `validateNode`
- `matchesType` ← `validateNode`
- `normalizeTypes` ← `validateNode`
- `some` ← `validateNode`
- `validateNode` ← `validateNode`, `validateToolArgs`

## Symbols

### `ToolArgValidation`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/mcp/validate-tool-args.ts:1`
- **Export:** yes
- **Visibility:** public
- **Returns:** `| { ok: true; args: Record<string, unknown> }
  | { ok: false; error: string }`
- **Called by:** see module reverse index / flow diagrams

### `JsonSchema`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/mcp/validate-tool-args.ts:5`
- **Export:** no
- **Visibility:** public
- **Returns:** `{
  type?: string | string[];
  properties?: Record<string, JsonSchema>;
  required?: string[];
  additionalProperties?: boolean;
  items?: JsonSchema;
}`
- **Called by:** see module reverse index / flow diagrams

### `validateToolArgs`
- **Kind:** function
- **File:** `frontend/src/app/core/mcp/validate-tool-args.ts:17`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `schema`: `object`
  - `args`: `Record<string, unknown>`
- **Returns:** `ToolArgValidation`
- **Calls:** `validateNode()`
- **Called by:** see module reverse index / flow diagrams

### `validateNode`
- **Kind:** function
- **File:** `frontend/src/app/core/mcp/validate-tool-args.ts:32`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `schema`: `JsonSchema`
  - `value`: `unknown`
  - `path`: `string`
- **Returns:** `void`
- **Calls:** `Array.isArray()`, `Object.entries()`, `Object.keys()`, `matchesType()`, `normalizeTypes()`, `types.includes()`, `types.join()`, `types.some()`, `validateNode()`, `value.forEach()`
- **Called by:** `validateToolArgs`, `validateNode`

### `normalizeTypes`
- **Kind:** function
- **File:** `frontend/src/app/core/mcp/validate-tool-args.ts:73`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `type`: `string | string[] | undefined`
- **Returns:** `string[]`
- **Calls:** `Array.isArray()`
- **Called by:** `validateNode`

### `matchesType`
- **Kind:** function
- **File:** `frontend/src/app/core/mcp/validate-tool-args.ts:80`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `type`: `string`
  - `value`: `unknown`
- **Returns:** `boolean`
- **Calls:** `Array.isArray()`, `Number.isFinite()`, `Number.isInteger()`
- **Called by:** `validateNode`
