import { splitAssistantMessage } from './split-assistant-message';

describe('splitAssistantMessage', () => {
  it('splits preamble before ## Verdict', () => {
    const text = [
      'First I recall combat damage…',
      '',
      '## Verdict',
      'Confirmed',
      '## Answer',
      'First strike deals damage first.',
    ].join('\n');

    const split = splitAssistantMessage(text);
    expect(split.thinking).toContain('First I recall');
    expect(split.answer.startsWith('## Verdict')).toBe(true);
    expect(split.answer).toContain('## Answer');
  });

  it('returns only answer when text starts with a structured heading', () => {
    const split = splitAssistantMessage('## Answer\nHello');
    expect(split.thinking).toBeNull();
    expect(split.answer).toBe('## Answer\nHello');
  });

  it('treats streaming buffer without headings as thinking', () => {
    const split = splitAssistantMessage('Hmm, let me think…', {
      streaming: true,
    });
    expect(split.thinking).toBe('Hmm, let me think…');
    expect(split.answer).toBe('');
  });

  it('keeps unstructured finished text as answer', () => {
    const split = splitAssistantMessage('1. Qual é o nome exato?');
    expect(split.thinking).toBeNull();
    expect(split.answer).toBe('1. Qual é o nome exato?');
  });
});
