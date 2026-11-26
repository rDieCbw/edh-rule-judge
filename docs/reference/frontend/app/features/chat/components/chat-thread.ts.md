# `frontend/src/app/features/chat/components/chat-thread.ts`

Generated API reference. Symbols: **5**.

## Reverse call index (same-file)

- `phase` ← `ChatThreadComponent.phaseLabel`
- `scrollHost` ← `ChatThreadComponent.ngAfterViewChecked`, `ChatThreadComponent.onScroll`

## Symbols

### `ChatThreadComponent`
- **Kind:** class
- **File:** `frontend/src/app/features/chat/components/chat-thread.ts:22`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `@Component({
  selector: 'app-chat-thread',
  imports: [AssistantMessageComponent, UserMessageComponent],
  host: {
    class: 'flex min-h-0 flex-1 flex-col overflow-hidden',
  },
  template: `
    <div
      #scrollHost
      class="min-h-0 flex-1 overflow-y-auto px-4 py-6"
      (scroll)="onScroll()"
    >
      <div class="mx-auto flex w-full max-w-[48rem] flex-col gap-4">
        @if (!items().length && !busy()) {
          <div class="flex min-h-[50vh] flex-col items-center justify-center text-center">
            <p
              class="m-0 font-[family-name:var(--font-brand)] text-4xl font-semibold tracking-tight text-[var(--app-fg)] md:text-5xl"
            >
              Magic AI
            </p>
            <p class="mt-3 max-w-md text-base text-[var(--app-muted)]">
              Local rules judge for Commander — ask in your language.
            </p>
            <div class="mt-8 flex w-full max-w-lg flex-col gap-2">
              @for (s of suggestions; track s) {
                <button
                  type="button"
                  class="rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] px-4 py-3 text-left text-sm text-[var(--app-fg)] transition hover:border-[var(--app-accent)] hover:bg-[var(--app-surface-2)]"
                  (click)="suggestionClick.emit(s)"
                >
                  {{ s }}
                </button>
              }
            </div>
          </div>
        } @else {
          @for (item of items(); track item.id) {
            @if (item.kind === 'user') {
              <app-user-message [text]="item.text" />
            } @else {
              <app-assistant-message
                [text]="item.text"
                [citations]="item.citations"
                [cards]="item.cards"
                [tools]="item.tools"
                [streaming]="item.streaming"
                [trace]="item.trace ?? null"
              />
            }
          }

          @if (busy() && phase() !== 'idle' && phase() !== 'done') {
            <div class="flex justify-start">
              <span
                class="inline-flex items-center gap-2 rounded-full border border-[var(--app-border)] bg-[var(--app-surface)] px-3 py-1 text-xs text-[var(--app-muted)]"
              >
                <span
                  class="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--app-accent)]"
                ></span>
                {{ phaseLabel() }}
              </span>
            </div>
          }
        }
      </div>
    </div>
  `,
})`
- **Called by:** see module reverse index / flow diagrams

### `ChatThreadComponent.ngAfterViewChecked`
- **Kind:** method
- **File:** `frontend/src/app/features/chat/components/chat-thread.ts:104`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `void`
- **Calls:** `this.scrollHost()`
- **Called by:** see module reverse index / flow diagrams

### `ChatThreadComponent.requestScroll`
- **Kind:** method
- **File:** `frontend/src/app/features/chat/components/chat-thread.ts:115`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `void`
- **Calls:** *(none in body)*
- **Called by:** see module reverse index / flow diagrams

### `ChatThreadComponent.onScroll`
- **Kind:** method
- **File:** `frontend/src/app/features/chat/components/chat-thread.ts:119`
- **Export:** no
- **Visibility:** protected
- **Parameters:** *(none)*
- **Returns:** `void`
- **Calls:** `this.scrollHost()`
- **Called by:** see module reverse index / flow diagrams

### `ChatThreadComponent.phaseLabel`
- **Kind:** method
- **File:** `frontend/src/app/features/chat/components/chat-thread.ts:128`
- **Export:** no
- **Visibility:** protected
- **Parameters:** *(none)*
- **Returns:** `string`
- **Calls:** `this.phase()`
- **Called by:** see module reverse index / flow diagrams
