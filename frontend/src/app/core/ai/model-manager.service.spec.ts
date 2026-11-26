import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { AIRuntimeService } from './ai-runtime.service';
import { EmbeddingEngineService } from './embedding-engine.service';
import { CHAT_MODEL_ID } from './model-catalog';
import { ModelManagerService } from './model-manager.service';

describe('ModelManagerService', () => {
  let manager: ModelManagerService;
  let runtime: AIRuntimeService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AIRuntimeService, EmbeddingEngineService, ModelManagerService],
    });
    manager = TestBed.inject(ModelManagerService);
    runtime = TestBed.inject(AIRuntimeService);
  });

  it('lists allowlisted catalog entries', () => {
    const catalog = manager.listCatalog();
    expect(catalog.some((entry) => entry.modelId === CHAT_MODEL_ID)).toBe(true);
  });

  it('fails chat load when WebGPU is unavailable', async () => {
    vi.spyOn(manager, 'refreshWebGpu').mockResolvedValue(false);
    manager.webGpuInfo.set('WebGPU is not available in this browser.');

    await expect(manager.loadDefaultChatModel()).rejects.toThrow();
    expect(manager.phase()).toBe('error');
    expect(manager.lastError()).toContain('WebGPU');
  });

  it('marks chat ready after successful initialize', async () => {
    vi.spyOn(manager, 'refreshWebGpu').mockResolvedValue(true);
    vi.spyOn(runtime, 'initialize').mockImplementation(async (_id, onProgress) => {
      onProgress?.({ progress: 0.5, timeElapsed: 1, text: 'Downloading…' });
      onProgress?.({ progress: 1, timeElapsed: 2, text: 'Finish loading' });
    });

    await manager.loadDefaultChatModel();
    expect(manager.phase()).toBe('ready');
    expect(manager.getStatus(CHAT_MODEL_ID).ready).toBe(true);
    expect(manager.overallProgress()).toBe(1);
  });
});
