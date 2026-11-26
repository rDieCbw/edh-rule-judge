# `frontend/src/app/features/chat/components/rule-refs.ts`

Generated API reference. Symbols: **1**.

## Reverse call index (same-file)

*(no intra-file calls recorded)*

## Symbols

### `RuleRefsComponent`
- **Kind:** class
- **File:** `frontend/src/app/features/chat/components/rule-refs.ts:3`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `@Component({
  selector: 'app-rule-refs',
  template: `
    @if (refs().length) {
      <div class="mt-3 flex flex-wrap gap-2">
        @for (ref of refs(); track ref) {
          <span
            class="inline-flex items-center rounded-md border border-[var(--app-border)] bg-[var(--app-surface-2)] px-2 py-0.5 font-mono text-xs text-[var(--app-muted)]"
          >
            {{ ref }}
          </span>
        }
      </div>
    }
  `,
})`
- **Called by:** see module reverse index / flow diagrams
