import {
  Component,
  computed,
  effect,
  input,
  signal,
} from '@angular/core';

import type { TurnTrace } from '../../../core/ai';
import type { CardPreviewData } from '../models/chat-ui.models';
import { MarkdownPipe } from '../pipes/markdown.pipe';
import { assistantWaitLabel } from '../utils/assistant-wait-label';
import { splitAssistantMessage } from '../utils/split-assistant-message';
import { CardPreviewComponent } from './card-preview';
import { RuleRefsComponent } from './rule-refs';
import { TurnTracePanelComponent } from './turn-trace-panel';

@Component({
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
        <app-turn-trace-panel [trace]="trace() ?? null" />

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
})
export class AssistantMessageComponent {
  readonly text = input.required<string>();
  readonly citations = input<string[]>([]);
  readonly cards = input<CardPreviewData[]>([]);
  readonly streaming = input(false);
  readonly trace = input<TurnTrace | null>(null);

  /** Body visibility; user can collapse even while tokens stream. */
  readonly thinkingOpen = signal(false);

  /** Once the user collapses during a stream, do not force-reopen. */
  private readonly thinkingUserCollapsed = signal(false);

  readonly parts = computed(() =>
    splitAssistantMessage(this.text(), { streaming: this.streaming() }),
  );

  /** True while the model is still streaming into the Thinking section. */
  readonly thinkingStreaming = computed(
    () =>
      this.streaming() &&
      !!this.parts().thinking &&
      !this.parts().answer,
  );

  /** Stage-aware copy while waiting for Thinking/Answer tokens. */
  readonly waitLabel = computed(() => assistantWaitLabel(this.trace()));

  constructor() {
    effect(() => {
      if (this.thinkingStreaming() && !this.thinkingUserCollapsed()) {
        this.thinkingOpen.set(true);
      }
    });
  }

  protected toggleThinking(): void {
    const next = !this.thinkingOpen();
    this.thinkingOpen.set(next);
    this.thinkingUserCollapsed.set(!next);
  }
}
