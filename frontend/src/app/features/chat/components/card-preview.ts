import { Component, computed, input } from '@angular/core';

import type { CardPreviewData } from '../models/chat-ui.models';
import { scryfallImageUrl } from '../utils/card-from-tool';

@Component({
  selector: 'app-card-preview',
  template: `
    <article
      class="flex gap-3 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-2)] p-3"
    >
      @if (imageUrl(); as src) {
        <img
          [src]="src"
          [alt]="card().name"
          class="h-36 w-auto shrink-0 rounded-md object-cover"
          loading="lazy"
        />
      }
      <div class="min-w-0 flex-1">
        <div class="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <h3 class="m-0 text-sm font-semibold text-[var(--app-fg)]">
            {{ card().name }}
          </h3>
          @if (card().manaCost) {
            <span class="font-mono text-xs text-[var(--app-muted)]">{{
              card().manaCost
            }}</span>
          }
        </div>
        @if (card().typeLine) {
          <p class="m-0 mt-1 text-xs text-[var(--app-muted)]">
            {{ card().typeLine }}
          </p>
        }
        @if (card().oracleText) {
          <p
            class="m-0 mt-2 whitespace-pre-wrap text-xs leading-relaxed text-[var(--app-fg)]"
          >
            {{ card().oracleText }}
          </p>
        }
      </div>
    </article>
  `,
})
export class CardPreviewComponent {
  readonly card = input.required<CardPreviewData>();

  protected readonly imageUrl = computed(() => {
    const id = this.card().id;
    return id ? scryfallImageUrl(id) : null;
  });
}
