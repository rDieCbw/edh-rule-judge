import { toOpenAiChatMessages } from './chat-message.mapper';

describe('toOpenAiChatMessages', () => {
  it('maps roles and optional names', () => {
    expect(
      toOpenAiChatMessages([
        { role: 'system', content: 'rules' },
        { role: 'user', content: 'hi' },
        { role: 'tool', content: '{}', name: 'search_cards' },
      ]),
    ).toEqual([
      { role: 'system', content: 'rules' },
      { role: 'user', content: 'hi' },
      { role: 'tool', content: '{}', name: 'search_cards' },
    ]);
  });
});
