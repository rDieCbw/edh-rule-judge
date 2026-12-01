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

  it('treats streaming buffer without headings as answer (no think tags)', () => {
    const split = splitAssistantMessage('Hmm, first strike deals…', {
      streaming: true,
    });
    expect(split.thinking).toBeNull();
    expect(split.answer).toBe('Hmm, first strike deals…');
  });

  it('keeps streaming <think> buffer in Thinking, not Answer', () => {
    const split = splitAssistantMessage('<think>\nStill figuring…', {
      streaming: true,
    });
    expect(split.thinking).toContain('Still figuring');
    expect(split.answer).toBe('');
  });

  it('keeps unstructured finished text as answer', () => {
    const split = splitAssistantMessage('1. Qual é o nome exato?');
    expect(split.thinking).toBeNull();
    expect(split.answer).toBe('1. Qual é o nome exato?');
  });

  it('treats <think> blocks as collapsible thinking', () => {
    const text = [
      '<think>',
      'Internal notes about combat damage.',
      '</think>',
      '',
      '## Verdict',
      'Confirmed',
    ].join('\n');
    const split = splitAssistantMessage(text);
    expect(split.thinking).toContain('Internal notes');
    expect(split.answer.startsWith('## Verdict')).toBe(true);
  });

  it('keeps unclosed <think> in the Thinking panel (not answer)', () => {
    const text =
      '<think>\nOkay, first strike deals damage first. But';
    const split = splitAssistantMessage(text);
    expect(split.thinking).toContain('first strike');
    expect(split.answer).toBe('');
  });

  it('puts prose after closed </think> into Answer (not Thinking)', () => {
    const text = [
      '<think>',
      'Internal CoT about first strike.',
      '</think>',
      '',
      'Both creatures die after the first-strike damage step.',
    ].join('\n');
    const split = splitAssistantMessage(text);
    expect(split.thinking).toContain('Internal CoT');
    expect(split.thinking).not.toContain('Both creatures die');
    expect(split.answer).toContain('Both creatures die');
  });

  it('moves mid-message <think> into Thinking, not Answer', () => {
    const text = [
      '<think>',
      'First pass CoT.',
      '</think>',
      '',
      '## Verdict',
      'Confirmed',
      '## Answer',
      'Partial…',
      '<think>',
      'Continuation CoT should not show in answer.',
      '</think>',
      '',
      'Rest of answer.',
      '## Citations',
      '- CR 702.7b',
    ].join('\n');
    const split = splitAssistantMessage(text);
    expect(split.thinking).toContain('First pass CoT');
    expect(split.thinking).toContain('Continuation CoT');
    expect(split.answer).toContain('## Verdict');
    expect(split.answer).toContain('Rest of answer');
    expect(split.answer).not.toContain('Continuation CoT');
  });
});
