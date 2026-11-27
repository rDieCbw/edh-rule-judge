import {
  extractCitationsFromText,
  filterCitationsToAllowed,
  stripThinkTags,
} from './answer-postprocess';

describe('answer-postprocess', () => {
  it('strips closed think blocks', () => {
    const raw =
      '<think>internal reasoning</think>\n\n## Verdict\nConfirmed\n';
    expect(stripThinkTags(raw)).toBe('## Verdict\nConfirmed');
  });

  it('strips unclosed think until a heading', () => {
    const raw = '<think>still thinking\n## Answer\nDone';
    expect(stripThinkTags(raw)).toBe('## Answer\nDone');
  });

  it('strips mid-message think blocks too', () => {
    const raw = [
      '<think>one</think>',
      '## Answer',
      'Partial',
      '<think>two</think>',
      'Done',
    ].join('\n');
    expect(stripThinkTags(raw)).toBe('## Answer\nPartial\n\nDone');
  });

  it('extracts CR citations from free text', () => {
    const text = 'See {CR 702.7b} and CR 510.4 for combat.';
    expect(extractCitationsFromText(text)).toEqual(['CR 702.7b', 'CR 510.4']);
  });

  it('filters citations to the closure set', () => {
    const allowed = new Set(['702.7b', '510.4']);
    expect(
      filterCitationsToAllowed(
        ['CR 702.7b', 'CR 999.9', 'CR 510.4'],
        allowed,
      ),
    ).toEqual(['CR 702.7b', 'CR 510.4']);
  });
});
