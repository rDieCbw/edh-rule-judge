import { Injectable, computed, inject, signal } from '@angular/core';

import { ModelManagerService } from '../ai/model-manager.service';
import { ToolDiscoveryService } from '../mcp/tool-discovery.service';
import { LocalRagEngineService } from '../rag/local-rag-engine.service';

import {
  BOOTSTRAP_STEP_DEFS,
  type BootstrapPhase,
  type BootstrapStep,
  type BootstrapStepId,
} from './bootstrap.types';

function initialSteps(): BootstrapStep[] {
  return BOOTSTRAP_STEP_DEFS.map((def) => ({
    id: def.id,
    label: def.label,
    status: 'pending' as const,
  }));
}

@Injectable()
export class AppBootstrapService {
  private readonly models = inject(ModelManagerService);
  private readonly rag = inject(LocalRagEngineService);
  private readonly discovery = inject(ToolDiscoveryService);

  private runPromise: Promise<void> | null = null;

  readonly phase = signal<BootstrapPhase>('idle');
  readonly steps = signal<BootstrapStep[]>(initialSteps());
  readonly statusText = signal('Waiting to start…');
  readonly lastError = signal<string | null>(null);
  readonly activeStepId = signal<BootstrapStepId | null>(null);

  /** 0–1 progress for the active step (models or RAG). */
  readonly currentProgress = computed(() => {
    const step = this.activeStepId();
    if (step === 'embeddings' || step === 'chat_model') {
      return this.models.overallProgress();
    }
    if (step === 'rules_index') {
      return this.rag.indexProgress();
    }
    if (step === 'webgpu' || step === 'mcp') {
      return this.phase() === 'ready' ? 1 : 0.05;
    }
    return 0;
  });

  readonly isReady = computed(() => this.phase() === 'ready');

  /** Kick off cold start. Idempotent while running or already ready. */
  start(): Promise<void> {
    if (this.phase() === 'ready') {
      return Promise.resolve();
    }
    if (this.runPromise) {
      return this.runPromise;
    }
    this.runPromise = this.runPipeline().finally(() => {
      if (this.phase() !== 'running') {
        this.runPromise = null;
      }
    });
    return this.runPromise;
  }

  /** Full restart from the first step. */
  retry(): Promise<void> {
    this.runPromise = null;
    this.phase.set('idle');
    this.steps.set(initialSteps());
    this.statusText.set('Retrying setup…');
    this.lastError.set(null);
    this.activeStepId.set(null);
    return this.start();
  }

  private async runPipeline(): Promise<void> {
    this.phase.set('running');
    this.lastError.set(null);
    this.steps.set(initialSteps());

    try {
      await this.runStep('webgpu', async () => {
        this.statusText.set('Checking WebGPU…');
        const ok = await this.models.refreshWebGpu();
        if (!ok) {
          throw new Error(
            this.models.webGpuInfo() ??
              'WebGPU is required for the chat model. No cloud fallback is available.',
          );
        }
        this.statusText.set('WebGPU available');
      });

      await this.runStep('embeddings', async () => {
        this.statusText.set('Loading embedding model…');
        await this.models.loadDefaultEmbeddingModel();
        this.statusText.set(this.models.statusText());
      });

      await this.runStep('rules_index', async () => {
        this.statusText.set('Indexing Comprehensive Rules…');
        const status = await this.rag.ensureIndex();
        if (!status.ready) {
          throw new Error(
            this.rag.lastIndexError() ?? 'Rules index is not ready.',
          );
        }
        this.statusText.set(
          `Rules index ready (${status.chunkCount} chunks, v${status.version ?? '?'})`,
        );
      });

      await this.runStep('chat_model', async () => {
        this.statusText.set('Downloading chat model…');
        await this.models.loadDefaultChatModel();
        this.statusText.set(this.models.statusText());
      });

      await this.runStep('mcp', async () => {
        this.statusText.set('Connecting data tools…');
        await this.discovery.ensureRemoteTools(true);
        this.statusText.set('Data tools connected');
      });

      this.activeStepId.set(null);
      this.phase.set('ready');
      this.statusText.set('Ready');
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Setup failed.';
      this.lastError.set(message);
      this.statusText.set(message);
      this.phase.set('error');
      this.markActiveAsError();
    }
  }

  private async runStep(
    id: BootstrapStepId,
    action: () => Promise<void>,
  ): Promise<void> {
    this.activeStepId.set(id);
    this.patchStep(id, 'active');
    await action();
    this.patchStep(id, 'done');
  }

  private patchStep(id: BootstrapStepId, status: BootstrapStep['status']): void {
    this.steps.update((list) =>
      list.map((step) => (step.id === id ? { ...step, status } : step)),
    );
  }

  private markActiveAsError(): void {
    const id = this.activeStepId();
    if (!id) {
      return;
    }
    this.patchStep(id, 'error');
  }
}
