# `frontend/src/app/features/chat/components/turn-trace-panel.ts`

Generated API reference. Symbols: **15**.

## Reverse call index (same-file)

- `add` ← `TurnTracePanelComponent.toggleSpan`
- `clearInterval` ← `TurnTracePanelComponent.stopTicker`
- `click` ← `TurnTracePanelComponent.downloadJson`
- `createElement` ← `TurnTracePanelComponent.downloadJson`
- `createObjectURL` ← `TurnTracePanelComponent.downloadJson`
- `delete` ← `TurnTracePanelComponent.toggleSpan`
- `effect` ← `TurnTracePanelComponent.constructor`
- `elapsedMs` ← `TurnTracePanelComponent.barWidthPct`, `TurnTracePanelComponent.latencyLabel`
- `exportPayload` ← `TurnTracePanelComponent.copyJson`, `TurnTracePanelComponent.downloadJson`
- `formatLatencyMs` ← `TurnTracePanelComponent.latencyLabel`
- `has` ← `TurnTracePanelComponent.toggleSpan`
- `isFinite` ← `TurnTracePanelComponent.elapsedMs`
- `isLive` ← `TurnTracePanelComponent.constructor`
- `isSpanRunning` ← `TurnTracePanelComponent.elapsedMs`, `TurnTracePanelComponent.isRunning`, `TurnTracePanelComponent.toolOkLabel`
- `max` ← `TurnTracePanelComponent.barWidthPct`, `TurnTracePanelComponent.elapsedMs`
- `maxSpanMs` ← `TurnTracePanelComponent.barWidthPct`
- `now` ← `TurnTracePanelComponent.startTicker`
- `nowMs` ← `TurnTracePanelComponent.barWidthPct`, `TurnTracePanelComponent.latencyLabel`
- `onDestroy` ← `TurnTracePanelComponent.constructor`
- `parse` ← `TurnTracePanelComponent.elapsedMs`
- `revokeObjectURL` ← `TurnTracePanelComponent.downloadJson`
- `round` ← `TurnTracePanelComponent.barWidthPct`, `TurnTracePanelComponent.elapsedMs`
- `set` ← `TurnTracePanelComponent.copyJson`, `TurnTracePanelComponent.copySpan`, `TurnTracePanelComponent.startTicker`
- `setInterval` ← `TurnTracePanelComponent.startTicker`
- `spanJson` ← `TurnTracePanelComponent.copySpan`
- `spanLatencyMs` ← `TurnTracePanelComponent.elapsedMs`
- `startTicker` ← `TurnTracePanelComponent.constructor`
- `stopTicker` ← `TurnTracePanelComponent.constructor`
- `String` ← `TurnTracePanelComponent.spanJson`
- `stringify` ← `TurnTracePanelComponent.copyJson`, `TurnTracePanelComponent.downloadJson`, `TurnTracePanelComponent.spanJson`
- `trim` ← `TurnTracePanelComponent.spanLabel`
- `update` ← `TurnTracePanelComponent.toggleSpan`
- `writeText` ← `TurnTracePanelComponent.copyJson`, `TurnTracePanelComponent.copySpan`

## Symbols

### `TurnTracePanelComponent`
- **Kind:** class
- **File:** `frontend/src/app/features/chat/components/turn-trace-panel.ts:19`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `@Component({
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
})`
- **Called by:** see module reverse index / flow diagrams

### `TurnTracePanelComponent.constructor`
- **Kind:** constructor
- **File:** `frontend/src/app/features/chat/components/turn-trace-panel.ts:192`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `unknown`
- **Calls:** `effect()`, `this.destroyRef.onDestroy()`, `this.isLive()`, `this.startTicker()`, `this.stopTicker()`
- **Called by:** see module reverse index / flow diagrams

### `TurnTracePanelComponent.isRunning`
- **Kind:** method
- **File:** `frontend/src/app/features/chat/components/turn-trace-panel.ts:237`
- **Export:** no
- **Visibility:** protected
- **Parameters:**
  - `span`: `TraceSpan`
- **Returns:** `boolean`
- **Calls:** `isSpanRunning()`
- **Called by:** see module reverse index / flow diagrams

### `TurnTracePanelComponent.spanLabel`
- **Kind:** method
- **File:** `frontend/src/app/features/chat/components/turn-trace-panel.ts:241`
- **Export:** no
- **Visibility:** protected
- **Parameters:**
  - `span`: `TraceSpan`
- **Returns:** `string`
- **Calls:** `name.trim()`
- **Called by:** see module reverse index / flow diagrams

### `TurnTracePanelComponent.toolOkLabel`
- **Kind:** method
- **File:** `frontend/src/app/features/chat/components/turn-trace-panel.ts:251`
- **Export:** no
- **Visibility:** protected
- **Parameters:**
  - `span`: `TraceSpan`
- **Returns:** `'ok' | 'fail' | null`
- **Calls:** `isSpanRunning()`
- **Called by:** see module reverse index / flow diagrams

### `TurnTracePanelComponent.latencyLabel`
- **Kind:** method
- **File:** `frontend/src/app/features/chat/components/turn-trace-panel.ts:261`
- **Export:** no
- **Visibility:** protected
- **Parameters:**
  - `span`: `TraceSpan`
- **Returns:** `string`
- **Calls:** `formatLatencyMs()`, `this.elapsedMs()`, `this.nowMs()`
- **Called by:** see module reverse index / flow diagrams

### `TurnTracePanelComponent.barWidthPct`
- **Kind:** method
- **File:** `frontend/src/app/features/chat/components/turn-trace-panel.ts:265`
- **Export:** no
- **Visibility:** protected
- **Parameters:**
  - `span`: `TraceSpan`
- **Returns:** `number | null`
- **Calls:** `Math.max()`, `Math.round()`, `this.elapsedMs()`, `this.maxSpanMs()`, `this.nowMs()`
- **Called by:** see module reverse index / flow diagrams

### `TurnTracePanelComponent.spanJson`
- **Kind:** method
- **File:** `frontend/src/app/features/chat/components/turn-trace-panel.ts:278`
- **Export:** no
- **Visibility:** protected
- **Parameters:**
  - `span`: `TraceSpan`
- **Returns:** `string`
- **Calls:** `JSON.stringify()`, `String()`
- **Called by:** `TurnTracePanelComponent.copySpan`

### `TurnTracePanelComponent.toggleSpan`
- **Kind:** method
- **File:** `frontend/src/app/features/chat/components/turn-trace-panel.ts:286`
- **Export:** no
- **Visibility:** protected
- **Parameters:**
  - `id`: `string`
- **Returns:** `void`
- **Calls:** `next.add()`, `next.delete()`, `next.has()`, `this.openSpans.update()`
- **Called by:** see module reverse index / flow diagrams

### `TurnTracePanelComponent.copySpan`
- **Kind:** method
- **File:** `frontend/src/app/features/chat/components/turn-trace-panel.ts:298`
- **Export:** no
- **Visibility:** protected
- **Parameters:**
  - `span`: `TraceSpan`
- **Returns:** `Promise<void>`
- **Calls:** `navigator.clipboard.writeText()`, `this.copyHintId.set()`, `this.copyHintMessage.set()`, `this.spanJson()`
- **Called by:** see module reverse index / flow diagrams

### `TurnTracePanelComponent.copyJson`
- **Kind:** method
- **File:** `frontend/src/app/features/chat/components/turn-trace-panel.ts:309`
- **Export:** no
- **Visibility:** protected
- **Parameters:** *(none)*
- **Returns:** `Promise<void>`
- **Calls:** `JSON.stringify()`, `navigator.clipboard.writeText()`, `this.copyStatus.set()`, `this.exportPayload()`
- **Called by:** see module reverse index / flow diagrams

### `TurnTracePanelComponent.downloadJson`
- **Kind:** method
- **File:** `frontend/src/app/features/chat/components/turn-trace-panel.ts:322`
- **Export:** no
- **Visibility:** protected
- **Parameters:** *(none)*
- **Returns:** `void`
- **Calls:** `JSON.stringify()`, `URL.createObjectURL()`, `URL.revokeObjectURL()`, `a.click()`, `document.createElement()`, `this.exportPayload()`
- **Called by:** see module reverse index / flow diagrams

### `TurnTracePanelComponent.elapsedMs`
- **Kind:** method
- **File:** `frontend/src/app/features/chat/components/turn-trace-panel.ts:338`
- **Export:** no
- **Visibility:** private
- **Parameters:**
  - `span`: `TraceSpan`
  - `now`: `number`
- **Returns:** `number`
- **Calls:** `Date.parse()`, `Math.max()`, `Math.round()`, `Number.isFinite()`, `isSpanRunning()`, `spanLatencyMs()`
- **Called by:** `TurnTracePanelComponent.latencyLabel`, `TurnTracePanelComponent.barWidthPct`

### `TurnTracePanelComponent.startTicker`
- **Kind:** method
- **File:** `frontend/src/app/features/chat/components/turn-trace-panel.ts:349`
- **Export:** no
- **Visibility:** private
- **Parameters:** *(none)*
- **Returns:** `void`
- **Calls:** `Date.now()`, `setInterval()`, `this.nowMs.set()`
- **Called by:** `TurnTracePanelComponent.constructor`

### `TurnTracePanelComponent.stopTicker`
- **Kind:** method
- **File:** `frontend/src/app/features/chat/components/turn-trace-panel.ts:359`
- **Export:** no
- **Visibility:** private
- **Parameters:** *(none)*
- **Returns:** `void`
- **Calls:** `clearInterval()`
- **Called by:** `TurnTracePanelComponent.constructor`
