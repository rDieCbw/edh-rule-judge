import { Component, input } from '@angular/core';

import type { TurnTrace } from '../../../core/ai';
import type {
  CardPreviewData,
  ToolChipData,
} from '../models/chat-ui.models';
import { MarkdownPipe } from '../pipes/markdown.pipe';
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
        @if (tools().length) {
          <div class="mb-3 flex flex-wrap gap-1.5">
            @for (tool of tools(); track $index) {
              <span
                class="inline-flex items-center gap-1 rounded-md bg-[var(--app-surface-2)] px-2 py-0.5 font-mono text-[11px] text-[var(--app-muted)]"
              >
                {{ tool.name }}
                @if (tool.ok === null) {
                  <span class="text-[var(--app-accent)]">…</span>
                } @else if (tool.ok) {
                  <span class="text-emerald-600 dark:text-emerald-400">ok</span>
                } @else {
                  <span class="text-red-600 dark:text-red-400">fail</span>
                }
              </span>
            }
          </div>
        }

        @if (text()) {
          <div
            class="chat-md prose-chat"
            [class.opacity-80]="streaming()"
            [innerHTML]="text() | markdown"
          ></div>
        } @else if (streaming()) {
          <p class="m-0 text-[var(--app-muted)]">Thinking…</p>
        }

        <app-rule-refs [refs]="citations()" />

        @if (cards().length) {
          <div class="mt-3 flex flex-col gap-2">
            @for (card of cards(); track card.name + (card.id ?? '')) {
              <app-card-preview [card]="card" />
            }
          </div>
        }

        <app-turn-trace-panel [trace]="trace() ?? null" />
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
  readonly tools = input<ToolChipData[]>([]);
  readonly streaming = input(false);
  readonly trace = input<TurnTrace | null>(null);
}
