# `frontend/src/app/features/chat/components/assistant-message.ts`

Generated API reference. Symbols: **5**.

## Reverse call index (same-file)

- `effect` ← `AssistantMessageComponent.constructor`
- `set` ← `AssistantMessageComponent.constructor`, `AssistantMessageComponent.toggleThinking`
- `thinkingOpen` ← `AssistantMessageComponent.toggleThinking`
- `thinkingStreaming` ← `AssistantMessageComponent.constructor`
- `thinkingUserCollapsed` ← `AssistantMessageComponent.constructor`

## Symbols

### `AssistantMessageComponent`
- **Kind:** class
- **File:** `frontend/src/app/features/chat/components/assistant-message.ts:23`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `@Component({
  selector: 'app-assistant-message',
  imports: [
    MarkdownPipe,
    CardPreviewComponent,
    RuleRefsComponent,
    TurnTracePanelComponent,
  ],
  template: `
    <div class="flex justify-start">
      <div
        class="max-w-[min(100%,42rem)] rounded-2xl rounded-bl-md border border-[var(--app-border)] bg-[var(--app-surface)] px-4 py-3 text-sm leading-relaxed text-[var(--app-fg)] shadow-sm"
      >
        <app-turn-trace-panel [trace]="trace() ?? null" [live]="streaming()" />

        @if (parts().thinking; as thinking) {
          <div
            class="mb-3 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-2)]/60 text-xs text-[var(--app-muted)]"
          >
            <button
              type="button"
              class="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-[var(--app-fg)]"
              (click)="toggleThinking()"
              [attr.aria-expanded]="thinkingOpen()"
            >
              <span class="flex min-w-0 items-center gap-2 font-medium">
                @if (thinkingStreaming()) {
                  <span
                    class="inline-block size-3 shrink-0 animate-spin rounded-full border-2 border-[var(--app-muted)] border-t-[var(--app-accent)]"
                    role="status"
                    aria-label="Thinking streaming"
                  ></span>
                  <span>Thinking…</span>
                } @else {
                  <span>Thinking</span>
                }
              </span>
              <span aria-hidden="true">{{ thinkingOpen() ? '▾' : '▸' }}</span>
            </button>
            @if (thinkingOpen()) {
              <div
                class="chat-md prose-chat border-t border-[var(--app-border)] px-3 py-2 text-[var(--app-muted)]"
                [class.opacity-80]="thinkingStreaming()"
                [innerHTML]="thinking | markdown"
              ></div>
            }
          </div>
        }

        @if (coverageBadge(); as badge) {
          <p
            class="mb-2 mt-0 text-xs"
            [class.text-[var(--app-muted)]]="badge.tone === 'muted'"
            [class.text-amber-700]="badge.tone === 'warn'"
            [class.text-red-700]="badge.tone === 'danger'"
          >
            {{ badge.label }}
            @if (badge.sublabel) {
              <span class="opacity-80"> — {{ badge.sublabel }}</span>
            }
          </p>
        }

        @if (parts().answer) {
          <div
            class="chat-md prose-chat"
            [class.opacity-80]="streaming()"
            [innerHTML]="parts().answer | markdown"
          ></div>
        } @else if (streaming() && !parts().thinking) {
          <p class="m-0 flex items-center gap-2 text-[var(--app-muted)]">
            <span
              class="inline-block size-3 shrink-0 animate-spin rounded-full border-2 border-[var(--app-muted)] border-t-[var(--app-accent)]"
              role="status"
              [attr.aria-label]="waitLabel()"
            ></span>
            <span>{{ waitLabel() }}</span>
          </p>
        }

        <app-rule-refs [refs]="citations()" />

        @if (cards().length) {
          <div class="mt-3 flex flex-col gap-2">
            @for (card of cards(); track card.name + (card.id ?? '')) {
              <app-card-preview [card]="card" />
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: `
    :host ::ng-deep .chat-md {
      word-break: break-word;
    }
    :host ::ng-deep .chat-md p {
      margin: 0 0 0.75rem;
    }
    :host ::ng-deep .chat-md p:last-child {
      margin-bottom: 0;
    }
    :host ::ng-deep .chat-md pre {
      margin: 0.75rem 0;
      overflow-x: auto;
      border-radius: 0.5rem;
      background: var(--app-code-bg);
      padding: 0.75rem 1rem;
      font-size: 0.8rem;
    }
    :host ::ng-deep .chat-md code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.85em;
    }
    :host ::ng-deep .chat-md :not(pre) > code {
      border-radius: 0.25rem;
      background: var(--app-surface-2);
      padding: 0.1em 0.35em;
    }
    :host ::ng-deep .chat-md ul,
    :host ::ng-deep .chat-md ol {
      margin: 0.5rem 0 0.75rem;
      padding-left: 1.25rem;
    }
    :host ::ng-deep .chat-md a {
      color: var(--app-accent);
    }
  `,
})`
- **Called by:** see module reverse index / flow diagrams

### `AssistantMessageComponent.constructor`
- **Kind:** constructor
- **File:** `frontend/src/app/features/chat/components/assistant-message.ts:207`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `unknown`
- **Calls:** `effect()`, `this.thinkingOpen.set()`, `this.thinkingStreaming()`, `this.thinkingUserCollapsed()`
- **Called by:** see module reverse index / flow diagrams

### `AssistantMessageComponent.toggleThinking`
- **Kind:** method
- **File:** `frontend/src/app/features/chat/components/assistant-message.ts:215`
- **Export:** no
- **Visibility:** protected
- **Parameters:** *(none)*
- **Returns:** `void`
- **Calls:** `this.thinkingOpen()`, `this.thinkingOpen.set()`, `this.thinkingUserCollapsed.set()`
- **Called by:** see module reverse index / flow diagrams

### `coverageFromTrace`
- **Kind:** function
- **File:** `frontend/src/app/features/chat/components/assistant-message.ts:222`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `trace`: `TurnTrace | null | undefined`
- **Returns:** `{
  regime: CoverageRegime | null;
  reason: InsufficientReason | null;
  cause: CoverageCause | null;
}`
- **Calls:** *(none in body)*
- **Called by:** see module reverse index / flow diagrams

### `insufficientReasonLabel`
- **Kind:** function
- **File:** `frontend/src/app/features/chat/components/assistant-message.ts:254`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `reason`: `InsufficientReason | null`
- **Returns:** `string | null`
- **Calls:** *(none in body)*
- **Called by:** see module reverse index / flow diagrams
