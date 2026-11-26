import { AsyncPipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from 'primeng/button';
import { Card } from 'primeng/card';
import { ProgressBar } from 'primeng/progressbar';
import { Tag } from 'primeng/tag';
import { catchError, map, of, startWith } from 'rxjs';

import { RulesApiService } from '../../core/api';
import {
  CHAT_MODEL_ID,
  EMBEDDING_MODEL_ID,
  ModelManagerService,
} from '../../core/ai';
import { AppBootstrapService } from '../../core/bootstrap';
import {
  LocalRagEngineService,
  type RagIndexStatus,
} from '../../core/rag';
import { TOOL_REGISTRY } from '../../core/mcp';
import { COMPREHENSIVE_RULES_CORPUS_ID } from '../../core/storage';

@Component({
  selector: 'app-settings-page',
  imports: [AsyncPipe, Button, Card, ProgressBar, RouterLink, Tag],
  templateUrl: './settings.page.html',
})
export class SettingsPage implements OnInit {
  private readonly rulesApi = inject(RulesApiService);
  protected readonly models = inject(ModelManagerService);
  protected readonly rag = inject(LocalRagEngineService);
  protected readonly bootstrap = inject(AppBootstrapService);
  private readonly registry = inject(TOOL_REGISTRY);

  protected readonly chatModelId = CHAT_MODEL_ID;
  protected readonly embeddingModelId = EMBEDDING_MODEL_ID;

  protected readonly ragStatus = signal<RagIndexStatus | null>(null);
  protected readonly ragBusy = signal(false);
  protected readonly mcpToolCount = signal(0);

  protected readonly rulesMeta$ = this.rulesApi.getMetadata().pipe(
    map((meta) => ({
      state: 'ok' as const,
      version: meta.version,
      ruleCount: meta.rule_count,
    })),
    startWith({ state: 'loading' as const }),
    catchError(() => of({ state: 'error' as const })),
  );

  async ngOnInit(): Promise<void> {
    await this.models.refreshWebGpu();
    await this.refreshRagStatus();
    this.mcpToolCount.set(this.registry.list().length);
  }

  protected async retrySetup(): Promise<void> {
    await this.bootstrap.retry();
    await this.refreshRagStatus();
    this.mcpToolCount.set(this.registry.list().length);
  }

  protected async forceReindex(): Promise<void> {
    this.ragBusy.set(true);
    try {
      await this.models.loadDefaultEmbeddingModel();
      const status = await this.rag.ensureIndex({ force: true });
      this.ragStatus.set(status);
    } catch {
      await this.refreshRagStatus();
    } finally {
      this.ragBusy.set(false);
    }
  }

  protected async unload(): Promise<void> {
    await this.models.disposeAll();
  }

  protected webGpuSeverity(): 'success' | 'danger' | 'warn' {
    const value = this.models.webGpuOk();
    if (value === null) {
      return 'warn';
    }
    return value ? 'success' : 'danger';
  }

  protected webGpuLabel(): string {
    const value = this.models.webGpuOk();
    if (value === null) {
      return 'Checking WebGPU…';
    }
    return value ? 'WebGPU available' : 'WebGPU unavailable';
  }

  protected bootstrapProgressPercent(): number {
    return Math.round(this.bootstrap.currentProgress() * 100);
  }

  protected ragProgressPercent(): number {
    return Math.round(this.rag.indexProgress() * 100);
  }

  protected ragError(): string | null {
    return this.rag.lastIndexError();
  }

  protected bootstrapSeverity(): 'success' | 'danger' | 'warn' | 'info' {
    switch (this.bootstrap.phase()) {
      case 'ready':
        return 'success';
      case 'error':
        return 'danger';
      case 'running':
        return 'info';
      default:
        return 'warn';
    }
  }

  protected bootstrapLabel(): string {
    switch (this.bootstrap.phase()) {
      case 'ready':
        return 'Setup ready';
      case 'error':
        return 'Setup failed';
      case 'running':
        return 'Setup in progress';
      default:
        return 'Setup idle';
    }
  }

  private async refreshRagStatus(): Promise<void> {
    const status = await this.rag.indexStatus(COMPREHENSIVE_RULES_CORPUS_ID);
    this.ragStatus.set(status);
  }
}
