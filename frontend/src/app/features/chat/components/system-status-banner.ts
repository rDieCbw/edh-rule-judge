import { Component, computed, inject } from '@angular/core';

import { AppBootstrapService } from '../../../core/bootstrap';
import { ModelManagerService } from '../../../core/ai';

@Component({
  selector: 'app-system-status-banner',
  template: `
    @if (banner(); as b) {
      <div
        class="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--app-border)] px-4 py-2.5 text-sm"
        [class]="b.tone"
        role="status"
      >
        <p class="m-0 text-[var(--app-fg)]">{{ b.message }}</p>
      </div>
    }
  `,
})
export class SystemStatusBannerComponent {
  private readonly bootstrap = inject(AppBootstrapService);
  private readonly models = inject(ModelManagerService);

  protected readonly banner = computed(() => {
    // Cold-start overlay covers the app until ready.
    if (!this.bootstrap.isReady()) {
      return null;
    }

    const webGpu = this.models.webGpuInfo();
    if (
      this.models.webGpuOk() === false ||
      (webGpu && webGpu.toLowerCase().includes('not available'))
    ) {
      return {
        message:
          webGpu ||
          'WebGPU became unavailable. Reload the page to retry setup.',
        tone: 'bg-red-50 dark:bg-red-950/40',
      };
    }

    if (this.models.phase() === 'error' && this.models.lastError()) {
      return {
        message: this.models.lastError()!,
        tone: 'bg-red-50 dark:bg-red-950/40',
      };
    }

    return null;
  });
}
