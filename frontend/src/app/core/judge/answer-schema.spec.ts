import {
  degradeAnswerForCitationWarning,
  enforceVerdictForCoverageRegime,
  markdownToJudgePayload,
  parseAnswerResult,
  parseGlossResult,
  renderJudgeAnswerMarkdown,
  replaceJudgeCitationsMarkdown,
  splitThinkingAndAnswerMarkdown,
} from './answer-schema';

describe('answer-schema', () => {
  it('parses Markdown judge sections into a payload', () => {
    const md = [
      '## Verdict',
      'Confirmed',
      '## Assumptions',
      '- board clear',
      '## Answer',
      'First strike damages first.',
      '## Citations',
      '- CR 702.7b',
      '- CR 704.5',
      '## Missing info',
      '(none)',
    ].join('\n');
    const payload = markdownToJudgePayload(md);
    expect(payload.verdict).toBe('Confirmed');
    expect(payload.answer).toContain('First strike');
    expect(payload.citations).toEqual(['CR 702.7b', 'CR 704.5']);
    expect(payload.assumptions).toEqual(['board clear']);
    expect(payload.missingInfo).toEqual([]);
  });

  it('splits thinking preamble from structured Markdown', () => {
    const raw =
      'Checking first strike.\n\n## Verdict\nConfirmed\n## Answer\nOk\n## Citations\n- CR 702.7\n## Assumptions\n(none)\n## Missing info\n(none)';
    const split = splitThinkingAndAnswerMarkdown(raw);
    expect(split.thinking).toContain('Checking first strike');
    expect(split.answerMarkdown.startsWith('## Verdict')).toBe(true);
  });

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

  it('keeps Confirmed when engineAnswered despite insufficient explanation coverage', () => {
    const base = {
      verdict: 'Confirmed' as const,
      assumptions: [],
      answer: 'combat resolved',
      citations: ['CR 510.2'],
      missingInfo: [],
    };
    const out = enforceVerdictForCoverageRegime(base, 'insufficient', {
      engineAnswered: true,
    });
    expect(out.payload.verdict).toBe('Confirmed');
    expect(out.payload.missingInfo.some((m) => m.includes('incomplete'))).toBe(
      true,
    );

    const cond = enforceVerdictForCoverageRegime(
      { ...base, verdict: 'Conditional' },
      'insufficient',
      { engineAnswered: true },
    );
    expect(cond.payload.verdict).toBe('Conditional');

    const insuffIn = enforceVerdictForCoverageRegime(
      { ...base, verdict: 'Insufficient' },
      'insufficient',
      { engineAnswered: true },
    );
    expect(insuffIn.payload.verdict).toBe('Confirmed');
  });

  it('parses gloss-only JSON for engineAnswered path', () => {
    const gloss = parseGlossResult(
      JSON.stringify({
        verdict: 'Confirmed',
        assumptions: [],
        gloss: 'Porque 702.4b cria o segundo passo.',
        citations: ['CR 702.4b'],
        missingInfo: [],
      }),
    );
    expect(gloss.gloss).toContain('702.4b');
    expect(gloss.verdict).toBe('Confirmed');
  });

  it('replaces Citations section to match canonical list', () => {
    const md = renderJudgeAnswerMarkdown({
      verdict: 'Confirmed',
      assumptions: [],
      answer: 'ok',
      citations: ['CR 702.4'],
      missingInfo: [],
    });
    const updated = replaceJudgeCitationsMarkdown(md, [
      'CR 510.1c',
      'CR 509.1h',
      'CR 702.4b',
      'CR 704.5g',
    ]);
    expect(updated).toContain('- CR 510.1c');
    expect(updated).toContain('- CR 704.5g');
    expect(updated).not.toMatch(/## Citations\n- CR 702\.4\n/);
  });
});
