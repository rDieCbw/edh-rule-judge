import {
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import {
  formatLatencyMs,
  isSpanRunning,
  spanLatencyMs,
  turnWallClockMs,
  type TraceSpan,
  type TurnTrace,
} from '../../../core/ai';

@Component({
  selector: 'app-turn-trace-panel',
  imports: [],
  template: `
    @if (trace(); as t) {
      <div
        class="mb-3 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-2)]/60 text-xs text-[var(--app-muted)]"
      >
        <button
          type="button"
          class="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-[var(--app-fg)]"
          (click)="expanded.set(!expanded())"
          [attr.aria-expanded]="expanded()"
        >
          <span class="font-medium">
            Data flow · {{ t.spans.length }} span{{ t.spans.length === 1 ? '' : 's' }}
            @if (totalLabel(); as total) {
              <span
                class="font-normal tabular-nums"
                [class]="
                  isLive()
                    ? 'text-[var(--app-accent)]'
                    : 'text-[var(--app-muted)]'
                "
                > · {{ total }}</span
              >
            }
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
                    <div class="min-w-0 flex-1">
                      <p class="m-0 flex flex-wrap items-baseline gap-x-2 font-mono text-[11px] text-[var(--app-fg)]">
                        @if (isRunning(span)) {
                          <span
                            class="inline-block animate-pulse text-[var(--app-accent)]"
                            aria-label="running"
                            >…</span
                          >
                        } @else {
                          <span
                            [class]="
                              span.ok
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-red-600 dark:text-red-400'
                            "
                            >{{ span.ok ? '✓' : '!' }}</span
                          >
                        }
                        <span>{{ spanLabel(span) }}</span>
                        <span class="text-[var(--app-muted)]">· {{ span.phase }}</span>
                        @if (toolOkLabel(span); as toolOk) {
                          <span
                            class="rounded px-1 text-[10px]"
                            [class]="
                              toolOk === 'ok'
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                                : 'bg-red-500/15 text-red-700 dark:text-red-400'
                            "
                            >{{ toolOk }}</span
                          >
                        }
                        <span
                          class="ml-auto shrink-0 tabular-nums"
                          [class]="
                            isRunning(span)
                              ? 'text-[var(--app-accent)]'
                              : 'text-[var(--app-muted)]'
                          "
                        >
                          {{ latencyLabel(span) }}
                        </span>
                      </p>
                      <p class="m-0 mt-0.5 text-[var(--app-muted)]">{{ span.summary }}</p>
                      @if (barWidthPct(span); as pct) {
                        <div
                          class="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-[var(--app-border)]/60"
                          aria-hidden="true"
                        >
                          <div
                            class="h-full rounded-full bg-[var(--app-accent)]/70"
                            [style.width.%]="pct"
                          ></div>
                        </div>
                      }
                    </div>
                    <span class="shrink-0 pt-0.5 text-[var(--app-muted)]" aria-hidden="true">
                      {{ openSpans().has(span.id) ? '▾' : '▸' }}
                    </span>
                  </button>

                  @if (openSpans().has(span.id)) {
                    <div class="mt-2">
                      <div class="mb-1 flex justify-end">
                        <button
                          type="button"
                          class="rounded px-1.5 py-0.5 text-[10px] text-[var(--app-fg)] hover:bg-[var(--app-surface-2)]"
                          (click)="copySpan(span); $event.stopPropagation()"
                        >
                          Copy
                        </button>
                      </div>
                      <pre
                        class="m-0 max-h-96 overflow-auto whitespace-pre-wrap break-words rounded-md bg-[var(--app-code-bg)] p-2 font-mono text-[10px] leading-relaxed text-[var(--app-fg)]"
                        >{{ spanJson(span) }}</pre
                      >
                      @if (copyHintId() === span.id) {
                        <p class="m-0 mt-1 text-[10px] text-[var(--app-muted)]">
                          {{ copyHintMessage() }}
                        </p>
                      }
                    </div>
                  }
                </li>
              }
            </ol>

            <div class="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                class="app-btn app-btn--outline app-btn--sm"
                (click)="copyJson()"
              >
                Copy JSON
              </button>
              <button
                type="button"
                class="app-btn app-btn--outline app-btn--sm"
                (click)="downloadJson()"
              >
                Download JSON
              </button>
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
  private readonly destroyRef = inject(DestroyRef);

  readonly trace = input<TurnTrace | null>(null);
  /**
   * True while the assistant turn is still in progress (parent `streaming`).
   * Keeps the wall-clock total and ticker alive between spans.
   */
  readonly live = input(false);

  /** Outer panel open by default; span JSON stays collapsed until opened. */
  protected readonly expanded = signal(true);
  protected readonly openSpans = signal(new Set<string>());
  protected readonly copyStatus = signal<string | null>(null);
  protected readonly copyHintId = signal<string | null>(null);
  protected readonly copyHintMessage = signal<string | null>(null);
  /** Ticks while the turn is live or any span is running so timers count up. */
  protected readonly nowMs = signal(Date.now());

  private tickTimer: ReturnType<typeof setInterval> | null = null;

  constructor() {
    effect(() => {
      if (this.isLive()) {
        this.startTicker();
      } else {
        this.stopTicker();
      }
    });
    this.destroyRef.onDestroy(() => this.stopTicker());
  }

  protected readonly exportPayload = computed(() => this.trace());

  /** Turn still in progress: parent streaming flag or a running span. */
  protected readonly isLive = computed(() => {
    if (this.live()) {
      return true;
    }
    const t = this.trace();
    return Boolean(t?.spans.some((s) => isSpanRunning(s)));
  });

  protected readonly totalLabel = computed(() => {
    const t = this.trace();
    if (!t || t.spans.length === 0) {
      return null;
    }
    return formatLatencyMs(
      turnWallClockMs(t, this.nowMs(), { live: this.isLive() }),
    );
  });

  protected readonly maxSpanMs = computed(() => {
    const t = this.trace();
    if (!t?.spans.length) {
      return 0;
    }
    const now = this.nowMs();
    let max = 0;
    for (const span of t.spans) {
      max = Math.max(max, this.elapsedMs(span, now));
    }
    return max;
  });

  protected isRunning(span: TraceSpan): boolean {
    return isSpanRunning(span);
  }

  protected spanLabel(span: TraceSpan): string {
    if (span.name === 'tool_call') {
      const name = span.detail['name'];
      if (typeof name === 'string' && name.trim()) {
        return `tool_call · ${name}`;
      }
    }
    return span.name;
  }

  protected toolOkLabel(span: TraceSpan): 'ok' | 'fail' | null {
    if (span.name !== 'tool_call' || isSpanRunning(span)) {
      return null;
    }
    if (typeof span.detail['ok'] === 'boolean') {
      return span.detail['ok'] ? 'ok' : 'fail';
    }
    return span.ok ? 'ok' : 'fail';
  }

  protected latencyLabel(span: TraceSpan): string {
    return formatLatencyMs(this.elapsedMs(span, this.nowMs()));
  }

  protected barWidthPct(span: TraceSpan): number | null {
    const max = this.maxSpanMs();
    if (max <= 0) {
      return null;
    }
    const ms = this.elapsedMs(span, this.nowMs());
    if (ms <= 0) {
      return null;
    }
    return Math.max(2, Math.round((ms / max) * 100));
  }

  /** Full span object as JSON (no truncated fields). */
  protected spanJson(span: TraceSpan): string {
    try {
      return JSON.stringify(span, null, 2);
    } catch {
      return String(span);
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

  protected async copySpan(span: TraceSpan): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.spanJson(span));
      this.copyHintId.set(span.id);
      this.copyHintMessage.set('Copied');
    } catch {
      this.copyHintId.set(span.id);
      this.copyHintMessage.set('Copy failed');
    }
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
    a.download = `data-flow-${payload.turnId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  private elapsedMs(span: TraceSpan, now: number): number {
    if (isSpanRunning(span)) {
      const started = Date.parse(span.startedAt);
      if (!Number.isFinite(started)) {
        return 0;
      }
      return Math.max(0, Math.round(now - started));
    }
    return spanLatencyMs(span);
  }

  private startTicker(): void {
    if (this.tickTimer != null) {
      return;
    }
    this.nowMs.set(Date.now());
    this.tickTimer = setInterval(() => {
      this.nowMs.set(Date.now());
    }, 100);
  }

  private stopTicker(): void {
    if (this.tickTimer != null) {
      clearInterval(this.tickTimer);
      this.tickTimer = null;
    }
  }
}
