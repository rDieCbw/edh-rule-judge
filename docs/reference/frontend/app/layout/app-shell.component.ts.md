# `frontend/src/app/layout/app-shell.component.ts`

Generated API reference. Symbols: **4**.

## Reverse call index (same-file)

- `mobile` ← `AppShellComponent.isMobile`
- `set` ← `AppShellComponent.closeMobile`, `AppShellComponent.onResize`

## Symbols

### `AppShellComponent`
- **Kind:** class
- **File:** `frontend/src/app/layout/app-shell.component.ts:3`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `@Component({
  selector: 'app-shell',
  host: {
    class: 'block h-dvh',
  },
  template: `
    <div class="relative flex h-full overflow-hidden bg-[var(--app-bg)] text-[var(--app-fg)]">
      @if (mobileOpen()) {
        <button
          type="button"
          class="fixed inset-0 z-30 bg-black/40 md:hidden"
          aria-label="Close sidebar"
          (click)="mobileOpen.set(false)"
        ></button>
      }

      <div
        class="z-40 h-full shrink-0 transition-transform md:relative md:translate-x-0"
        [class.fixed]="true"
        [class.inset-y-0]="true"
        [class.left-0]="true"
        [class.-translate-x-full]="!mobileOpen() && isMobile()"
        [class.translate-x-0]="mobileOpen() || !isMobile()"
        [class.md:static]="true"
      >
        <ng-content select="[sidebar]" />
      </div>

      <div class="flex min-w-0 flex-1 flex-col">
        <div class="flex items-center gap-2 border-b border-[var(--app-border)] px-3 py-2 md:hidden">
          <button
            type="button"
            class="rounded-lg border border-[var(--app-border)] px-3 py-1.5 text-sm"
            (click)="mobileOpen.set(true)"
          >
            Menu
          </button>
          <span class="font-[family-name:var(--font-brand)] text-lg font-semibold"
            >Magic AI</span
          >
        </div>
        <ng-content select="[main]" />
      </div>
    </div>
  `,
})`
- **Called by:** see module reverse index / flow diagrams

### `AppShellComponent.isMobile`
- **Kind:** method
- **File:** `frontend/src/app/layout/app-shell.component.ts:55`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `boolean`
- **Calls:** `this.mobile()`
- **Called by:** see module reverse index / flow diagrams

### `AppShellComponent.onResize`
- **Kind:** method
- **File:** `frontend/src/app/layout/app-shell.component.ts:59`
- **Export:** no
- **Visibility:** public
- **Decorators:** `@HostListener('window:resize')`
- **Parameters:** *(none)*
- **Returns:** `void`
- **Calls:** `this.mobile.set()`, `this.mobileOpen.set()`
- **Called by:** see module reverse index / flow diagrams

### `AppShellComponent.closeMobile`
- **Kind:** method
- **File:** `frontend/src/app/layout/app-shell.component.ts:68`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `void`
- **Calls:** `this.mobileOpen.set()`
- **Called by:** see module reverse index / flow diagrams
