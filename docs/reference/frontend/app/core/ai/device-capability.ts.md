# `frontend/src/app/core/ai/device-capability.ts`

Generated API reference. Symbols: **6**.

## Reverse call index (same-file)

- `filter` ← `detectWebGpu`
- `join` ← `detectWebGpu`
- `requestAdapter` ← `detectWebGpu`
- `requestAdapterInfo` ← `resolveAdapterInfo`
- `resolveAdapterInfo` ← `detectWebGpu`

## Symbols

### `WebGpuCapability`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/device-capability.ts:1`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  ok: boolean;
  adapterInfo?: string;
  reason?: string;
}`
- **Called by:** see module reverse index / flow diagrams

### `AdapterInfoLike`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/device-capability.ts:7`
- **Export:** no
- **Visibility:** public
- **Returns:** `{
  vendor?: string;
  architecture?: string;
  description?: string;
}`
- **Called by:** see module reverse index / flow diagrams

### `GpuAdapterLike`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/device-capability.ts:13`
- **Export:** no
- **Visibility:** public
- **Returns:** `{
  requestAdapterInfo?: () => Promise<AdapterInfoLike>;
  info?: AdapterInfoLike;
}`
- **Called by:** see module reverse index / flow diagrams

### `GpuNavigator`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/device-capability.ts:18`
- **Export:** no
- **Visibility:** public
- **Returns:** `Navigator & {
  gpu?: {
    requestAdapter: () => Promise<GpuAdapterLike | null>;
  };
}`
- **Called by:** see module reverse index / flow diagrams

### `detectWebGpu`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/device-capability.ts:27`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `nav`: `GpuNavigator` — (optional) default=navigator
- **Returns:** `Promise<WebGpuCapability>`
- **Calls:** `[info.vendor, info.architecture, info.description]
        .filter()`, `[info.vendor, info.architecture, info.description]
        .filter(Boolean)
        .join()`, `nav.gpu.requestAdapter()`, `resolveAdapterInfo()`
- **Called by:** see module reverse index / flow diagrams

### `resolveAdapterInfo`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/device-capability.ts:63`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `adapter`: `GpuAdapterLike`
- **Returns:** `Promise<AdapterInfoLike | undefined>`
- **Calls:** `adapter.requestAdapterInfo()`
- **Called by:** `detectWebGpu`
