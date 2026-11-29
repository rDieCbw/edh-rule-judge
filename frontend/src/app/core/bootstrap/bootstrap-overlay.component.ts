import { Component, inject } from '@angular/core';

import { AppBootstrapService } from './app-bootstrap.service';
import type { BootstrapStepStatus } from './bootstrap.types';

@Component({
  selector: 'app-bootstrap-overlay',
  imports: [],
  template: `
    @if (!bootstrap.isReady()) {
      <div
        class="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[var(--app-bg)] px-6 py-8 text-[var(--app-fg)]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="bootstrap-title"
        aria-busy="true"
      >
        <div class="w-full max-w-md">
          <p
            class="mb-1 text-sm uppercase tracking-wide text-[var(--app-muted)]"
          >
            Magic AI
          </p>
          <h1 id="bootstrap-title" class="mb-2 text-2xl font-semibold">
            Preparing your local judge
          </h1>
          <p class="mb-6 text-sm text-[var(--app-muted)]">
            Models and rules stay on this device. First visit may take a few
            minutes while weights download.
          </p>

          <ul class="mb-6 list-none space-y-3 p-0">
            @for (step of bootstrap.steps(); track step.id) {
              <li class="flex items-start gap-3 text-sm">
                <span
                  class="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
                  [class]="statusClass(step.status)"
                  aria-hidden="true"
                  >{{ statusGlyph(step.status) }}</span
                >
                <div class="min-w-0 flex-1">
                  <p
                    class="m-0 font-medium"
                    [class.opacity-50]="step.status === 'pending'"
                  >
                    {{ step.label }}
                  </p>
                </div>
              </li>
            }
          </ul>

          <div class="app-progress mb-3" role="progressbar" [attr.aria-valuenow]="progressPercent()" aria-valuemin="0" aria-valuemax="100">
            <span [style.width.%]="progressPercent()"></span>
          </div>
          <p class="m-0 mb-1 text-right text-xs tabular-nums text-[var(--app-muted)]">
            {{ progressPercent() }}%
          </p>
          <p class="m-0 mb-4 text-sm text-[var(--app-muted)]">
            {{ bootstrap.statusText() }}
          </p>

          @if (bootstrap.phase() === 'error') {
            <div class="flex flex-col gap-3">
              @if (bootstrap.lastError(); as err) {
                <p class="m-0 text-sm text-red-600 dark:text-red-400" role="alert">
                  {{ err }}
                </p>
              }
              <button
                type="button"
                class="app-btn"
                (click)="onRetry()"
                [disabled]="bootstrap.phase() === 'running'"
              >
                Retry
              </button>
            </div>
          }
        </div>
      </div>
    }
  `,
})
export class BootstrapOverlayComponent {
  protected readonly bootstrap = inject(AppBootstrapService);

  protected progressPercent(): number {
    return Math.round(this.bootstrap.currentProgress() * 100);
  }

  protected onRetry(): void {
    void this.bootstrap.retry();
  }

  protected statusGlyph(status: BootstrapStepStatus): string {
    switch (status) {
      case 'done':
        return '✓';
      case 'active':
        return '…';
      case 'error':
        return '!';
      default:
        return '·';
    }
  }

  protected statusClass(status: BootstrapStepStatus): string {
    switch (status) {
      case 'done':
        return 'bg-teal-600 text-white';
      case 'active':
        return 'bg-teal-100 text-teal-900 dark:bg-teal-900 dark:text-teal-100';
      case 'error':
        return 'bg-red-600 text-white';
      default:
        return 'bg-[var(--app-surface-2)] text-[var(--app-muted)]';
    }
  }
}
