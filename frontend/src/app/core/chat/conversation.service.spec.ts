import { TestBed } from '@angular/core/testing';

import { INDEXED_DB, InMemoryChatStore } from '../storage';
import { ConversationService, truncateTitle } from './conversation.service';

describe('ConversationService', () => {
  let service: ConversationService;
  let store: InMemoryChatStore;

  beforeEach(() => {
    store = new InMemoryChatStore();
    TestBed.configureTestingModule({
      providers: [
        ConversationService,
        { provide: INDEXED_DB, useValue: store },
      ],
    });
    service = TestBed.inject(ConversationService);
  });

  it('creates and lists conversations', async () => {
    const created = await service.createConversation();
    expect(created.title).toBe('New chat');
    expect(service.activeId()).toBe(created.id);

    await service.refreshConversations();
    expect(service.conversations().map((c) => c.id)).toContain(created.id);
  });

  it('persists turns and renames from first message', async () => {
    const created = await service.createConversation();
    await store.putTurn({
      conversationId: created.id,
      turnId: 't1',
      createdAt: new Date().toISOString(),
      userMessage: 'How does the stack work in Magic?',
      assistantMessage: 'The stack…',
      intent: 'judge',
      toolTrace: [],
      passageIds: [],
    });

    await service.renameFromFirstMessage(
      created.id,
      'How does the stack work in Magic?',
    );
    await service.refreshConversations();

    const row = service.conversations().find((c) => c.id === created.id);
    expect(row?.title).toContain('How does the stack');

    await service.selectConversation(created.id);
    expect(service.turns()).toHaveLength(1);
  });

  it('truncateTitle shortens long messages', () => {
    expect(truncateTitle('short')).toBe('short');
    expect(truncateTitle('x'.repeat(80)).endsWith('…')).toBe(true);
  });
});
