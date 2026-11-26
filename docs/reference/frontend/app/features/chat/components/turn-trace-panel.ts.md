# `frontend/src/app/features/chat/components/turn-trace-panel.ts`

Generated API reference. Symbols: **5**.

## Reverse call index (same-file)

- `add` ← `TurnTracePanelComponent.toggleSpan`
- `click` ← `TurnTracePanelComponent.downloadJson`
- `createElement` ← `TurnTracePanelComponent.downloadJson`
- `createObjectURL` ← `TurnTracePanelComponent.downloadJson`
- `delete` ← `TurnTracePanelComponent.toggleSpan`
- `exportPayload` ← `TurnTracePanelComponent.copyJson`, `TurnTracePanelComponent.downloadJson`
- `has` ← `TurnTracePanelComponent.toggleSpan`
- `revokeObjectURL` ← `TurnTracePanelComponent.downloadJson`
- `set` ← `TurnTracePanelComponent.copyJson`
- `String` ← `TurnTracePanelComponent.detailJson`
- `stringify` ← `TurnTracePanelComponent.copyJson`, `TurnTracePanelComponent.detailJson`, `TurnTracePanelComponent.downloadJson`
- `update` ← `TurnTracePanelComponent.toggleSpan`
- `writeText` ← `TurnTracePanelComponent.copyJson`

## Symbols

### `TurnTracePanelComponent`
- **Kind:** class
- **File:** `frontend/src/app/features/chat/components/turn-trace-panel.ts:6`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `@Component({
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
})`
- **Called by:** see module reverse index / flow diagrams

### `TurnTracePanelComponent.detailJson`
- **Kind:** method
- **File:** `frontend/src/app/features/chat/components/turn-trace-panel.ts:93`
- **Export:** no
- **Visibility:** protected
- **Parameters:**
  - `detail`: `Record<string, unknown>`
- **Returns:** `string`
- **Calls:** `JSON.stringify()`, `String()`
- **Called by:** see module reverse index / flow diagrams

### `TurnTracePanelComponent.toggleSpan`
- **Kind:** method
- **File:** `frontend/src/app/features/chat/components/turn-trace-panel.ts:101`
- **Export:** no
- **Visibility:** protected
- **Parameters:**
  - `id`: `string`
- **Returns:** `void`
- **Calls:** `next.add()`, `next.delete()`, `next.has()`, `this.openSpans.update()`
- **Called by:** see module reverse index / flow diagrams

### `TurnTracePanelComponent.copyJson`
- **Kind:** method
- **File:** `frontend/src/app/features/chat/components/turn-trace-panel.ts:113`
- **Export:** no
- **Visibility:** protected
- **Parameters:** *(none)*
- **Returns:** `Promise<void>`
- **Calls:** `JSON.stringify()`, `navigator.clipboard.writeText()`, `this.copyStatus.set()`, `this.exportPayload()`
- **Called by:** see module reverse index / flow diagrams

### `TurnTracePanelComponent.downloadJson`
- **Kind:** method
- **File:** `frontend/src/app/features/chat/components/turn-trace-panel.ts:126`
- **Export:** no
- **Visibility:** protected
- **Parameters:** *(none)*
- **Returns:** `void`
- **Calls:** `JSON.stringify()`, `URL.createObjectURL()`, `URL.revokeObjectURL()`, `a.click()`, `document.createElement()`, `this.exportPayload()`
- **Called by:** see module reverse index / flow diagrams
