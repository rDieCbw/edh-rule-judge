# `frontend/src/app/core/bootstrap/bootstrap-overlay.component.ts`

Generated API reference. Symbols: **5**.

## Reverse call index (same-file)

- `currentProgress` ← `BootstrapOverlayComponent.progressPercent`
- `retry` ← `BootstrapOverlayComponent.onRetry`
- `round` ← `BootstrapOverlayComponent.progressPercent`

## Symbols

### `BootstrapOverlayComponent`
- **Kind:** class
- **File:** `frontend/src/app/core/bootstrap/bootstrap-overlay.component.ts:6`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `@Component({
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
})`
- **Called by:** see module reverse index / flow diagrams

### `BootstrapOverlayComponent.progressPercent`
- **Kind:** method
- **File:** `frontend/src/app/core/bootstrap/bootstrap-overlay.component.ts:88`
- **Export:** no
- **Visibility:** protected
- **Parameters:** *(none)*
- **Returns:** `number`
- **Calls:** `Math.round()`, `this.bootstrap.currentProgress()`
- **Called by:** see module reverse index / flow diagrams

### `BootstrapOverlayComponent.onRetry`
- **Kind:** method
- **File:** `frontend/src/app/core/bootstrap/bootstrap-overlay.component.ts:92`
- **Export:** no
- **Visibility:** protected
- **Parameters:** *(none)*
- **Returns:** `void`
- **Calls:** `this.bootstrap.retry()`
- **Called by:** see module reverse index / flow diagrams

### `BootstrapOverlayComponent.statusGlyph`
- **Kind:** method
- **File:** `frontend/src/app/core/bootstrap/bootstrap-overlay.component.ts:96`
- **Export:** no
- **Visibility:** protected
- **Parameters:**
  - `status`: `BootstrapStepStatus`
- **Returns:** `string`
- **Calls:** *(none in body)*
- **Called by:** see module reverse index / flow diagrams

### `BootstrapOverlayComponent.statusClass`
- **Kind:** method
- **File:** `frontend/src/app/core/bootstrap/bootstrap-overlay.component.ts:109`
- **Export:** no
- **Visibility:** protected
- **Parameters:**
  - `status`: `BootstrapStepStatus`
- **Returns:** `string`
- **Calls:** *(none in body)*
- **Called by:** see module reverse index / flow diagrams
