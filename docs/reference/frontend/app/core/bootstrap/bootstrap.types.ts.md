# `frontend/src/app/core/bootstrap/bootstrap.types.ts`

Generated API reference. Symbols: **4**.

## Reverse call index (same-file)

*(no intra-file calls recorded)*

## Symbols

### `BootstrapPhase`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/bootstrap/bootstrap.types.ts:1`
- **Export:** yes
- **Visibility:** public
- **Returns:** `'idle' | 'running' | 'ready' | 'error'`
- **Called by:** see module reverse index / flow diagrams

### `BootstrapStepId`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/bootstrap/bootstrap.types.ts:3`
- **Export:** yes
- **Visibility:** public
- **Returns:** `| 'webgpu'
  | 'embeddings'
  | 'rules_index'
  | 'chat_model'
  | 'mcp'`
- **Called by:** see module reverse index / flow diagrams

### `BootstrapStepStatus`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/bootstrap/bootstrap.types.ts:10`
- **Export:** yes
- **Visibility:** public
- **Returns:** `'pending' | 'active' | 'done' | 'error'`
- **Called by:** see module reverse index / flow diagrams

### `BootstrapStep`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/bootstrap/bootstrap.types.ts:12`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  id: BootstrapStepId;
  label: string;
  status: BootstrapStepStatus;
}`
- **Called by:** see module reverse index / flow diagrams
