export type WebGpuCapability = {
  ok: boolean;
  adapterInfo?: string;
  reason?: string;
};

type AdapterInfoLike = {
  vendor?: string;
  architecture?: string;
  description?: string;
};

type GpuAdapterLike = {
  requestAdapterInfo?: () => Promise<AdapterInfoLike>;
  info?: AdapterInfoLike;
};

type GpuNavigator = Navigator & {
  gpu?: {
    requestAdapter: () => Promise<GpuAdapterLike | null>;
  };
};

/**
 * WebLLM chat requires WebGPU. Embeddings may fall back to WASM separately.
 */
export async function detectWebGpu(
  nav: GpuNavigator = navigator,
): Promise<WebGpuCapability> {
  if (!nav.gpu) {
    return {
      ok: false,
      reason: 'WebGPU is not available in this browser.',
    };
  }

  try {
    const adapter = await nav.gpu.requestAdapter();
    if (!adapter) {
      return {
        ok: false,
        reason: 'No WebGPU adapter was returned.',
      };
    }

    let adapterInfo: string | undefined;
    const info = await resolveAdapterInfo(adapter);
    if (info) {
      adapterInfo = [info.vendor, info.architecture, info.description]
        .filter(Boolean)
        .join(' · ');
    }

    return { ok: true, adapterInfo: adapterInfo || 'WebGPU adapter ready' };
  } catch (error) {
    return {
      ok: false,
      reason: error instanceof Error ? error.message : 'WebGPU probe failed.',
    };
  }
}

async function resolveAdapterInfo(
  adapter: GpuAdapterLike,
): Promise<AdapterInfoLike | undefined> {
  if (typeof adapter.requestAdapterInfo === 'function') {
    return adapter.requestAdapterInfo();
  }
  return adapter.info;
}
