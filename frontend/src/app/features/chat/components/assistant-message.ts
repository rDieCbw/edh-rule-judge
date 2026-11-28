import {
  Component,
  computed,
  effect,
  input,
  signal,
} from '@angular/core';

import type { TurnTrace } from '../../../core/ai';
import type {
  CoverageCause,
  CoverageRegime,
  InsufficientReason,
} from '../../../core/rag';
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

  /** Catalog honesty badge derived from answer/auditor trace detail.regime. */
  readonly coverageBadge = computed(() => {
    const { regime, reason, cause } = coverageFromTrace(this.trace());
    if (!regime) {
      return null;
    }
    if (regime === 'guaranteed') {
      return {
        label: 'Catalog-guaranteed',
        sublabel: null as string | null,
        tone: 'muted' as const,
      };
    }
    if (regime === 'best_effort') {
      return {
        label: 'Dynamic path',
        sublabel: cause === 'catalog_gap' ? 'Catalog gap' : null,
        tone: 'warn' as const,
      };
    }
    return {
      label: 'Insufficient coverage',
      sublabel: insufficientReasonLabel(reason),
      tone: 'danger' as const,
    };
  });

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

function coverageFromTrace(trace: TurnTrace | null | undefined): {
  regime: CoverageRegime | null;
  reason: InsufficientReason | null;
  cause: CoverageCause | null;
} {
  if (!trace?.spans?.length) {
    return { regime: null, reason: null, cause: null };
  }
  for (let i = trace.spans.length - 1; i >= 0; i -= 1) {
    const span = trace.spans[i]!;
    if (
      (span.name === 'llm_generate_answer' || span.name === 'auditor') &&
      span.status === 'completed'
    ) {
      const raw = span.detail?.['regime'] ?? span.detail?.['coverageRegime'];
      if (
        raw === 'guaranteed' ||
        raw === 'best_effort' ||
        raw === 'insufficient'
      ) {
        const reasonRaw = span.detail?.['insufficientReason'];
        const reason =
          reasonRaw === 'pathological_state' ? reasonRaw : null;
        const causeRaw = span.detail?.['coverageCause'];
        const cause = causeRaw === 'catalog_gap' ? causeRaw : null;
        return { regime: raw, reason, cause };
      }
    }
  }
  return { regime: null, reason: null, cause: null };
}

function insufficientReasonLabel(
  reason: InsufficientReason | null,
): string | null {
  if (reason === 'pathological_state') {
    return 'Pathological state';
  }
  return null;
}
