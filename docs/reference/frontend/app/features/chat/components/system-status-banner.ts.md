# `frontend/src/app/features/chat/components/system-status-banner.ts`

Generated API reference. Symbols: **1**.

## Reverse call index (same-file)

*(no intra-file calls recorded)*

## Symbols

### `SystemStatusBannerComponent`
- **Kind:** class
- **File:** `frontend/src/app/features/chat/components/system-status-banner.ts:6`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `@Component({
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
})`
- **Called by:** see module reverse index / flow diagrams
