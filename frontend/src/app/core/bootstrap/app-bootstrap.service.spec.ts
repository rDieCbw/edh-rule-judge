import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { ModelManagerService } from '../ai/model-manager.service';
import { ToolDiscoveryService } from '../mcp/tool-discovery.service';
import { LocalRagEngineService } from '../rag/local-rag-engine.service';

import { AppBootstrapService } from './app-bootstrap.service';

describe('AppBootstrapService', () => {
  let bootstrap: AppBootstrapService;
  let models: {
    refreshWebGpu: ReturnType<typeof vi.fn>;
    loadDefaultEmbeddingModel: ReturnType<typeof vi.fn>;
    loadDefaultChatModel: ReturnType<typeof vi.fn>;
    overallProgress: ReturnType<typeof signal<number>>;
    statusText: ReturnType<typeof signal<string>>;
    webGpuInfo: ReturnType<typeof signal<string | null>>;
  };
  let rag: {
    ensureIndex: ReturnType<typeof vi.fn>;
    indexProgress: ReturnType<typeof signal<number>>;
    lastIndexError: ReturnType<typeof signal<string | null>>;
  };
  let discovery: {
    ensureRemoteTools: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    models = {
      refreshWebGpu: vi.fn().mockResolvedValue(true),
      loadDefaultEmbeddingModel: vi.fn().mockResolvedValue(undefined),
      loadDefaultChatModel: vi.fn().mockResolvedValue(undefined),
      overallProgress: signal(0),
      statusText: signal('Idle'),
      webGpuInfo: signal<string | null>(null),
    };
    rag = {
      ensureIndex: vi.fn().mockResolvedValue({
        ready: true,
        version: '1',
        modelId: 'emb',
        chunkCount: 10,
      }),
      indexProgress: signal(0),
      lastIndexError: signal<string | null>(null),
    };
    discovery = {
      ensureRemoteTools: vi.fn().mockResolvedValue(undefined),
    };

    TestBed.configureTestingModule({
      providers: [
        AppBootstrapService,
        { provide: ModelManagerService, useValue: models },
        { provide: LocalRagEngineService, useValue: rag },
        { provide: ToolDiscoveryService, useValue: discovery },
      ],
    });
    bootstrap = TestBed.inject(AppBootstrapService);
  });

  it('runs steps in order and marks ready', async () => {
    const order: string[] = [];
    models.refreshWebGpu.mockImplementation(async () => {
      order.push('webgpu');
      return true;
    });
    models.loadDefaultEmbeddingModel.mockImplementation(async () => {
      order.push('embeddings');
    });
    rag.ensureIndex.mockImplementation(async () => {
      order.push('rules_index');
      return { ready: true, version: '1', modelId: 'emb', chunkCount: 10 };
    });
    models.loadDefaultChatModel.mockImplementation(async () => {
      order.push('chat_model');
    });
    discovery.ensureRemoteTools.mockImplementation(async () => {
      order.push('mcp');
    });

    await bootstrap.start();

    expect(order).toEqual([
      'webgpu',
      'embeddings',
      'rules_index',
      'chat_model',
      'mcp',
    ]);
    expect(bootstrap.phase()).toBe('ready');
    expect(bootstrap.isReady()).toBe(true);
    expect(bootstrap.steps().every((s) => s.status === 'done')).toBe(true);
  });

  it('stops on failure and does not mark ready', async () => {
    models.loadDefaultEmbeddingModel.mockRejectedValue(
      new Error('embedding failed'),
    );

    await bootstrap.start();

    expect(bootstrap.phase()).toBe('error');
    expect(bootstrap.isReady()).toBe(false);
    expect(bootstrap.lastError()).toContain('embedding failed');
    expect(models.loadDefaultChatModel).not.toHaveBeenCalled();
    expect(discovery.ensureRemoteTools).not.toHaveBeenCalled();

    const embStep = bootstrap.steps().find((s) => s.id === 'embeddings');
    expect(embStep?.status).toBe('error');
  });

  it('is idempotent while running or ready', async () => {
    let resolveEmb!: () => void;
    const embStarted = new Promise<void>((resolveStarted) => {
      models.loadDefaultEmbeddingModel.mockImplementation(
        () =>
          new Promise<void>((resolve) => {
            resolveEmb = resolve;
            resolveStarted();
          }),
      );
    });

    const first = bootstrap.start();
    const second = bootstrap.start();
    expect(second).toBe(first);

    await embStarted;
    resolveEmb();
    await first;

    await bootstrap.start();
    expect(models.refreshWebGpu).toHaveBeenCalledTimes(1);
  });

  it('retry re-runs the full pipeline after error', async () => {
    models.refreshWebGpu
      .mockResolvedValueOnce(false)
      .mockResolvedValue(true);
    models.webGpuInfo.set('WebGPU unavailable');

    await bootstrap.start();
    expect(bootstrap.phase()).toBe('error');

    await bootstrap.retry();
    expect(bootstrap.phase()).toBe('ready');
    expect(models.refreshWebGpu).toHaveBeenCalledTimes(2);
    expect(discovery.ensureRemoteTools).toHaveBeenCalled();
  });
});
