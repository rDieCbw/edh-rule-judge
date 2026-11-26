import { Injectable, inject, signal } from '@angular/core';

import { INDEXED_DB, type StoredConversation, type StoredTurn } from '../storage';

const TITLE_MAX = 48;

@Injectable({ providedIn: 'root' })
export class ConversationService {
  private readonly db = inject(INDEXED_DB);

  readonly conversations = signal<StoredConversation[]>([]);
  readonly activeId = signal<string | null>(null);
  readonly turns = signal<StoredTurn[]>([]);

  async refreshConversations(): Promise<void> {
    this.conversations.set(await this.db.listConversations());
  }

  async createConversation(title = 'New chat'): Promise<StoredConversation> {
    const now = new Date().toISOString();
    const conversation: StoredConversation = {
      id: crypto.randomUUID(),
      title,
      createdAt: now,
      updatedAt: now,
    };
    await this.db.putConversation(conversation);
    this.activeId.set(conversation.id);
    this.turns.set([]);
    await this.refreshConversations();
    return conversation;
  }

  async selectConversation(id: string): Promise<void> {
    this.activeId.set(id);
    this.turns.set(await this.db.listTurns(id));
  }

  async ensureActive(): Promise<StoredConversation> {
    const current = this.activeId();
    if (current) {
      const found = this.conversations().find((c) => c.id === current);
      if (found) {
        return found;
      }
      const listed = await this.db.listConversations();
      const match = listed.find((c) => c.id === current);
      if (match) {
        return match;
      }
    }
    return this.createConversation();
  }

  async renameFromFirstMessage(
    conversationId: string,
    message: string,
  ): Promise<void> {
    const listed = await this.db.listConversations();
    const existing = listed.find((c) => c.id === conversationId);
    if (!existing) {
      return;
    }
    const turns = await this.db.listTurns(conversationId);
    if (turns.length > 1) {
      return;
    }
    const title = truncateTitle(message);
    const updated: StoredConversation = {
      ...existing,
      title,
      updatedAt: new Date().toISOString(),
    };
    await this.db.putConversation(updated);
    await this.refreshConversations();
  }

  async touchConversation(conversationId: string): Promise<void> {
    const listed = await this.db.listConversations();
    const existing = listed.find((c) => c.id === conversationId);
    if (!existing) {
      return;
    }
    await this.db.putConversation({
      ...existing,
      updatedAt: new Date().toISOString(),
    });
    await this.refreshConversations();
  }

  async deleteConversation(id: string): Promise<void> {
    await this.db.deleteConversation(id);
    if (this.activeId() === id) {
      this.activeId.set(null);
      this.turns.set([]);
    }
    await this.refreshConversations();
  }

  async reloadTurns(conversationId: string): Promise<StoredTurn[]> {
    const turns = await this.db.listTurns(conversationId);
    if (this.activeId() === conversationId) {
      this.turns.set(turns);
    }
    return turns;
  }
}

export function truncateTitle(message: string, max = TITLE_MAX): string {
  const cleaned = message.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= max) {
    return cleaned || 'New chat';
  }
  return `${cleaned.slice(0, max - 1).trimEnd()}…`;
}
