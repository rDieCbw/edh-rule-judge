import { DatePipe } from '@angular/common';
import { Component, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';

import type { StoredConversation } from '../../../core/storage';
import { ThemeService } from '../../../core/theme';

@Component({
  selector: 'app-chat-sidebar',
  imports: [DatePipe, RouterLink],
  template: `
    <aside
      class="flex h-full flex-col border-r border-[var(--app-border)] bg-[var(--app-sidebar)] text-[var(--app-fg)]"
      [class.w-64]="!collapsed()"
      [class.w-16]="collapsed()"
    >
      <div class="flex items-center gap-2 p-3">
        @if (!collapsed()) {
          <button
            type="button"
            class="app-btn flex-1"
            (click)="newChat.emit()"
          >
            + New chat
          </button>
        } @else {
          <button
            type="button"
            class="app-btn app-btn--round"
            (click)="newChat.emit()"
            aria-label="New chat"
          >
            +
          </button>
        }
        <button
          type="button"
          class="app-btn app-btn--ghost app-btn--round"
          (click)="toggleCollapse.emit()"
          [attr.aria-label]="collapsed() ? 'Expand sidebar' : 'Collapse sidebar'"
        >
          {{ collapsed() ? '›' : '‹' }}
        </button>
      </div>

      <nav class="flex-1 overflow-y-auto px-2 pb-2" aria-label="Conversations">
        @for (c of conversations(); track c.id) {
          <button
            type="button"
            class="mb-1 flex w-full flex-col rounded-lg px-3 py-2 text-left transition-colors hover:bg-[var(--app-surface-2)]"
            [class.bg-[var(--app-surface-2)]]="c.id === activeId()"
            (click)="selectConversation.emit(c.id)"
          >
            @if (!collapsed()) {
              <span class="truncate text-sm font-medium">{{ c.title }}</span>
              <span class="text-[11px] text-[var(--app-muted)]">{{
                c.updatedAt | date: 'short'
              }}</span>
            } @else {
              <span class="mx-auto text-xs font-semibold uppercase">{{
                c.title.slice(0, 1)
              }}</span>
            }
          </button>
        }
      </nav>

      <div
        class="flex flex-col gap-1 border-t border-[var(--app-border)] p-3"
        [class.items-center]="collapsed()"
      >
        <button
          type="button"
          class="app-btn app-btn--ghost"
          [class.app-btn--round]="collapsed()"
          (click)="theme.toggle()"
          [attr.aria-label]="'Toggle theme'"
        >
          {{ theme.theme() === 'dark' ? 'Light' : 'Dark' }}
        </button>
        <a routerLink="/settings" class="no-underline">
          <button type="button" class="app-btn app-btn--ghost" [class.app-btn--round]="collapsed()">
            {{ collapsed() ? '⚙' : 'Settings' }}
          </button>
        </a>
      </div>
    </aside>
  `,
})
export class ChatSidebarComponent {
  protected readonly theme = inject(ThemeService);

  readonly conversations = input<StoredConversation[]>([]);
  readonly activeId = input<string | null>(null);
  readonly collapsed = input(false);

  readonly newChat = output<void>();
  readonly selectConversation = output<string>();
  readonly toggleCollapse = output<void>();
}
