import { Injectable, inject, signal } from '@angular/core';
import type { InitProgressReport } from '@mlc-ai/web-llm';

import { EmbeddingEngineService } from './embedding-engine.service';
import { AIRuntimeService } from './ai-runtime.service';
import type {
  ModelCatalogEntry,
  ModelInstallStatus,
  ModelManagerPort,
} from './contracts';
import { detectWebGpu } from './device-capability';
import {
  CHAT_MODEL_ID,
  EMBEDDING_MODEL_ID,
  MODEL_CATALOG,
  getCatalogEntry,
} from './model-catalog';

export type ModelManagerPhase =
  | 'idle'
  | 'checking'
  | 'downloading'
  | 'loading'
  | 'ready'
  | 'error';

@Injectable()
export class ModelManagerService implements ModelManagerPort {
  private readonly runtime = inject(AIRuntimeService);
  private readonly embeddings = inject(EmbeddingEngineService);

  private readonly statuses = new Map<string, ModelInstallStatus>();

  readonly phase = signal<ModelManagerPhase>('idle');
  readonly overallProgress = signal(0);
  readonly statusText = signal('Idle');
  readonly lastError = signal<string | null>(null);
  readonly webGpuOk = signal<boolean | null>(null);
  readonly webGpuInfo = signal<string | null>(null);

  constructor() {
    for (const entry of MODEL_CATALOG) {
      this.statuses.set(entry.modelId, {
        modelId: entry.modelId,
        ready: false,
        progress: 0,
      });
    }
  }

  listCatalog(): ModelCatalogEntry[] {
    return [...MODEL_CATALOG];
  }

  getStatus(modelId: string): ModelInstallStatus {
    return (
      this.statuses.get(modelId) ?? {
        modelId,
        ready: false,
        progress: 0,
      }
    );
  }

  async refreshWebGpu(): Promise<boolean> {
    const result = await detectWebGpu();
    this.webGpuOk.set(result.ok);
    this.webGpuInfo.set(result.adapterInfo ?? result.reason ?? null);
    return result.ok;
  }

  async ensureReady(modelIds: string[]): Promise<void> {
    this.lastError.set(null);
    this.phase.set('checking');
    this.statusText.set('Checking device capabilities…');
    this.overallProgress.set(0);

    const uniqueIds = [...new Set(modelIds)];
    for (const modelId of uniqueIds) {
      if (!getCatalogEntry(modelId)) {
        this.fail(`Model is not in the allowlist: ${modelId}`);
        throw new Error(`Model is not in the allowlist: ${modelId}`);
      }
    }

    const needsChat = uniqueIds.some(
      (id) => getCatalogEntry(id)?.kind === 'chat',
    );
    if (needsChat) {
      const ok = await this.refreshWebGpu();
      if (!ok) {
        this.fail(
          this.webGpuInfo() ??
            'WebGPU is required for the chat model. No cloud fallback is available.',
        );
        throw new Error(this.webGpuInfo() ?? 'WebGPU unavailable');
      }
    } else {
      await this.refreshWebGpu();
    }

    try {
      for (const modelId of uniqueIds) {
        const entry = getCatalogEntry(modelId)!;
        if (entry.kind === 'chat') {
          await this.loadChat(modelId);
        } else if (entry.kind === 'embedding') {
          await this.loadEmbedding(modelId);
        }
      }
      this.phase.set('ready');
      this.overallProgress.set(1);
      this.statusText.set('Models ready');
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Model loading failed.';
      this.fail(message);
      throw error;
    }
  }

  async loadDefaultChatModel(): Promise<void> {
    await this.ensureReady([CHAT_MODEL_ID]);
  }

  async loadDefaultEmbeddingModel(): Promise<void> {
    await this.ensureReady([EMBEDDING_MODEL_ID]);
  }

  async disposeAll(): Promise<void> {
    await this.runtime.unload();
    await this.embeddings.dispose();
    for (const modelId of this.statuses.keys()) {
      this.statuses.set(modelId, {
        modelId,
        ready: false,
        progress: 0,
      });
    }
    this.phase.set('idle');
    this.overallProgress.set(0);
    this.statusText.set('Unloaded');
    this.lastError.set(null);
  }

  private async loadChat(modelId: string): Promise<void> {
    this.phase.set('downloading');
    this.statusText.set(`Downloading chat model ${modelId}…`);
    this.patchStatus(modelId, { ready: false, progress: 0, error: undefined });

    await this.runtime.initialize(modelId, (report: InitProgressReport) => {
      const progress = report.progress;
      this.overallProgress.set(progress);
      this.patchStatus(modelId, { progress, ready: false });
      this.statusText.set(report.text);
      if (progress >= 1) {
        this.phase.set('loading');
      } else {
        this.phase.set('downloading');
      }
    });

    this.patchStatus(modelId, { ready: true, progress: 1 });
  }

  private async loadEmbedding(modelId: string): Promise<void> {
    this.phase.set('loading');
    this.statusText.set(`Loading embedding model ${modelId}…`);
    this.patchStatus(modelId, { ready: false, progress: 0.1, error: undefined });
    this.overallProgress.set(0.1);

    await this.embeddings.initialize(modelId);

    this.patchStatus(modelId, { ready: true, progress: 1 });
    this.overallProgress.set(1);
    this.statusText.set(
      `Embedding model ready (${this.embeddings.getDevice() ?? 'unknown'})`,
    );
  }

  private patchStatus(
    modelId: string,
    patch: Partial<Omit<ModelInstallStatus, 'modelId'>>,
  ): void {
    const current = this.getStatus(modelId);
    this.statuses.set(modelId, { ...current, ...patch, modelId });
  }

  private fail(message: string): void {
    this.phase.set('error');
    this.lastError.set(message);
    this.statusText.set(message);
  }
}
