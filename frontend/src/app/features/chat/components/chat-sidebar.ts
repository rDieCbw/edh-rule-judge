import { DatePipe } from '@angular/common';
import { Component, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from 'primeng/button';

import type { StoredConversation } from '../../../core/storage';
import { ThemeService } from '../../../core/theme';

@Component({
  selector: 'app-chat-sidebar',
  imports: [Button, DatePipe, RouterLink],
  template: `
    <aside
      class="flex h-full flex-col border-r border-[var(--app-border)] bg-[var(--app-sidebar)] text-[var(--app-fg)]"
      [class.w-64]="!collapsed()"
      [class.w-16]="collapsed()"
    >
      <div class="flex items-center gap-2 p-3">
        @if (!collapsed()) {
          <p-button
            label="New chat"
            icon="pi pi-plus"
            class="flex-1"
            (onClick)="newChat.emit()"
            styleClass="w-full"
          />
        } @else {
          <p-button
            icon="pi pi-plus"
            [rounded]="true"
            (onClick)="newChat.emit()"
            aria-label="New chat"
          />
        }
        <p-button
          [icon]="collapsed() ? 'pi pi-angle-right' : 'pi pi-angle-left'"
          [rounded]="true"
          [text]="true"
          (onClick)="toggleCollapse.emit()"
          [attr.aria-label]="collapsed() ? 'Expand sidebar' : 'Collapse sidebar'"
        />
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
        <p-button
          [icon]="theme.theme() === 'dark' ? 'pi pi-sun' : 'pi pi-moon'"
          [label]="collapsed() ? undefined : theme.theme() === 'dark' ? 'Light' : 'Dark'"
          [text]="true"
          (onClick)="theme.toggle()"
          [attr.aria-label]="'Toggle theme'"
        />
        <a routerLink="/settings" class="no-underline">
          <p-button
            icon="pi pi-cog"
            [label]="collapsed() ? undefined : 'Settings'"
            [text]="true"
          />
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
