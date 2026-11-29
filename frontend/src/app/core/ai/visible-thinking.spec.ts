import {
  ANSWER_REVEAL_CHUNK_CHARS,
  ANSWER_REVEAL_DELAY_MS,
  chunkMarkdownForReveal,
  delayMs,
  stripStructuredAnswerHeadings,
} from './visible-thinking';

describe('visible-thinking helpers', () => {
  it('strips structured headings from CoT prose', () => {
    const raw = [
      'Checking first strike.',
      '## Verdict',
      'Confirmed',
      '## Answer',
      'It works.',
    ].join('\n');
    const stripped = stripStructuredAnswerHeadings(raw);
    expect(stripped).not.toMatch(/^##\s/m);
    expect(stripped).toContain('Verdict');
    expect(stripped).toContain('Answer');
  });

  it('never splits a structured heading line', () => {
    const text = '## Verdict\nConfirmed\n## Answer\nBody text here.';
    const chunks = chunkMarkdownForReveal(text, 8);
    expect(chunks.join('')).toBe(text);
    expect(chunks.some((c) => c.startsWith('## Verdict'))).toBe(true);
  });

  it('returns a single chunk when text fits the budget', () => {
    expect(chunkMarkdownForReveal('short', ANSWER_REVEAL_CHUNK_CHARS)).toEqual([
      'short',
    ]);
  });

  it('exposes a positive reveal delay', () => {
    expect(ANSWER_REVEAL_DELAY_MS).toBeGreaterThan(0);
  });

  it('delayMs resolves after the requested timeout', async () => {
    const started = Date.now();
    await delayMs(15);
    expect(Date.now() - started).toBeGreaterThanOrEqual(10);
  });
});
