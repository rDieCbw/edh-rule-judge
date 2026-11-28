import {
  degradeAnswerForCitationWarning,
  enforceVerdictForCoverageRegime,
  parseAnswerResult,
  renderJudgeAnswerMarkdown,
} from './answer-schema';

describe('answer-schema', () => {
  it('parses a valid structured answer', () => {
    const payload = parseAnswerResult(
      JSON.stringify({
        verdict: 'Confirmed',
        assumptions: ['2/2 vs 1/1'],
        answer: 'Both deal damage then SBAs.',
        citations: ['CR 702.4b', 'CR 704.5f'],
        missingInfo: [],
      }),
    );
    expect(payload.verdict).toBe('Confirmed');
    expect(payload.citations).toEqual(['CR 702.4b', 'CR 704.5f']);
  });

  it('degrades Confirmed to Conditional on citation warning', () => {
    const degraded = degradeAnswerForCitationWarning(
      {
        verdict: 'Confirmed',
        assumptions: [],
        answer: 'ok',
        citations: ['CR 702.4'],
        missingInfo: [],
      },
      'missing_requires_check_citations',
      ['704.5f', '510.2'],
    );
    expect(degraded.verdict).toBe('Conditional');
    expect(degraded.missingInfo.some((m) => m.includes('704.5f'))).toBe(true);
  });

  it('renders Markdown sections for the chat splitter', () => {
    const md = renderJudgeAnswerMarkdown({
      verdict: 'Conditional',
      assumptions: ['A'],
      answer: 'Body',
      citations: ['CR 704.5'],
      missingInfo: ['blocker power'],
    });
    expect(md).toContain('## Verdict\nConditional');
    expect(md).toContain('## Answer\nBody');
    expect(md).toContain('## Citations\n- CR 704.5');
  });

  it('blocks Confirmed unless coverage is guaranteed', () => {
    const base = {
      verdict: 'Confirmed' as const,
      assumptions: [],
      answer: 'ok',
      citations: ['CR 100.1'],
      missingInfo: [],
    };
    expect(
      enforceVerdictForCoverageRegime(base, 'guaranteed').payload.verdict,
    ).toBe('Confirmed');
    expect(
      enforceVerdictForCoverageRegime(base, 'best_effort').payload.verdict,
    ).toBe('Conditional');
    expect(
      enforceVerdictForCoverageRegime(base, 'insufficient').payload.verdict,
    ).toBe('Insufficient');
  });
});
