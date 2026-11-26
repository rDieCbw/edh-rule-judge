import { detectWebGpu } from './device-capability';

describe('detectWebGpu', () => {
  it('reports missing gpu API', async () => {
    const result = await detectWebGpu({} as unknown as Navigator);
    expect(result.ok).toBe(false);
    expect(result.reason).toContain('WebGPU');
  });

  it('reports missing adapter', async () => {
    const result = await detectWebGpu({
      gpu: {
        requestAdapter: async () => null,
      },
    } as unknown as Navigator);
    expect(result.ok).toBe(false);
    expect(result.reason).toContain('adapter');
  });

  it('reports ready adapter', async () => {
    const result = await detectWebGpu({
      gpu: {
        requestAdapter: async () => ({
          requestAdapterInfo: async () => ({
            vendor: 'TestGPU',
            architecture: 'mock',
          }),
        }),
      },
    } as unknown as Navigator);
    expect(result.ok).toBe(true);
    expect(result.adapterInfo).toContain('TestGPU');
  });
});
