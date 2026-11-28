import {
  extractCitationsFromText,
  filterCitationsToAllowed,
  forceVerdictConditional,
  normalizeVerdictSection,
  stripThinkTags,
} from './answer-postprocess';

describe('answer-postprocess', () => {
  it('normalizes menu-literal Verdict to a single value', () => {
    const raw =
      '## Verdict\nConfirmed | Conditional | Insufficient\n## Answer\nOk';
    const result = normalizeVerdictSection(raw);
    expect(result.corrected).toBe(true);
    expect(result.verdict).toBe('Confirmed');
    expect(result.text).toContain('## Verdict\nConfirmed\n');
  });

  it('forceVerdictConditional never leaves Confirmed', () => {
    const out = forceVerdictConditional(
      '## Verdict\nConfirmed\n## Answer\nX',
      'missing SBA cite',
    );
    expect(out).toContain('## Verdict\nConditional');
    expect(out).toContain('## Missing info');
  });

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
