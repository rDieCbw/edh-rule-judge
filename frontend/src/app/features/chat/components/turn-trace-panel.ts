import { Component, computed, input, signal } from '@angular/core';
import { Button } from 'primeng/button';

import type { TurnTrace } from '../../../core/ai';

@Component({
  selector: 'app-turn-trace-panel',
  imports: [Button],
  template: `
    @if (trace(); as t) {
      <div
        class="mt-3 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-2)]/60 text-xs text-[var(--app-muted)]"
      >
        <button
          type="button"
          class="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-[var(--app-fg)]"
          (click)="expanded.set(!expanded())"
          [attr.aria-expanded]="expanded()"
        >
          <span class="font-medium">
            Flow Trace · {{ t.spans.length }} span{{ t.spans.length === 1 ? '' : 's' }}
          </span>
          <span aria-hidden="true">{{ expanded() ? '▾' : '▸' }}</span>
        </button>

        @if (expanded()) {
          <div class="border-t border-[var(--app-border)] px-3 py-2">
            <ol class="m-0 list-none space-y-2 p-0">
              @for (span of t.spans; track span.id) {
                <li class="rounded-lg border border-[var(--app-border)] bg-[var(--app-surface)] p-2">
                  <button
                    type="button"
                    class="flex w-full items-start justify-between gap-2 text-left"
                    (click)="toggleSpan(span.id)"
                  >
                    <div class="min-w-0">
                      <p class="m-0 font-mono text-[11px] text-[var(--app-fg)]">
                        <span
                          [class]="span.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'"
                          >{{ span.ok ? '✓' : '!' }}</span
                        >
                        {{ span.name }}
                        <span class="text-[var(--app-muted)]">· {{ span.phase }}</span>
                      </p>
                      <p class="m-0 mt-0.5 text-[var(--app-muted)]">{{ span.summary }}</p>
                    </div>
                    <span class="shrink-0 text-[var(--app-muted)]" aria-hidden="true">
                      {{ openSpans().has(span.id) ? '▾' : '▸' }}
                    </span>
                  </button>
                  @if (openSpans().has(span.id)) {
                    <pre
                      class="mt-2 max-h-96 overflow-auto rounded-md bg-[var(--app-code-bg)] p-2 font-mono text-[10px] leading-relaxed text-[var(--app-fg)]"
                      >{{ detailJson(span.detail) }}</pre
                    >
                  }
                </li>
              }
            </ol>

            <div class="mt-3 flex flex-wrap gap-2">
              <p-button
                label="Copy JSON"
                size="small"
                [outlined]="true"
                (onClick)="copyJson()"
              />
              <p-button
                label="Download JSON"
                size="small"
                [outlined]="true"
                (onClick)="downloadJson()"
              />
            </div>
            @if (copyStatus(); as status) {
              <p class="m-0 mt-2 text-[11px]">{{ status }}</p>
            }
          </div>
        }
      </div>
    }
  `,
})
export class TurnTracePanelComponent {
  readonly trace = input<TurnTrace | null>(null);

  protected readonly expanded = signal(false);
  protected readonly openSpans = signal(new Set<string>());
  protected readonly copyStatus = signal<string | null>(null);

  protected readonly exportPayload = computed(() => this.trace());

  protected detailJson(detail: Record<string, unknown>): string {
    try {
      return JSON.stringify(detail, null, 2);
    } catch {
      return String(detail);
    }
  }

  protected toggleSpan(id: string): void {
    this.openSpans.update((set) => {
      const next = new Set(set);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  protected async copyJson(): Promise<void> {
    const payload = this.exportPayload();
    if (!payload) {
      return;
    }
    try {
      await navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
      this.copyStatus.set('Copied to clipboard');
    } catch {
      this.copyStatus.set('Copy failed');
    }
  }

  protected downloadJson(): void {
    const payload = this.exportPayload();
    if (!payload) {
      return;
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `flow-trace-${payload.turnId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }
}
