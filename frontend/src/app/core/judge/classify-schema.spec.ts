import {
  ClassifyParseError,
  parseCitationsResult,
  parseClassifyResult,
  safeClassifyFallback,
  toIntentResult,
} from './classify-schema';

describe('classify-schema', () => {
  const inventory = {
    corpora: new Set(['comprehensive_rules']),
  };

  it('parses a valid classify payload and ignores tool fields', () => {
    const raw = JSON.stringify({
      languageCode: 'pt',
      languageConfidence: 0.9,
      domain: 'judge',
      confidence: 0.8,
      questionKind: 'rule_interpretation',
      needsClarify: false,
      questions: [],
      assumptions: ['Using current Oracle text.'],
      corpusId: 'comprehensive_rules',
    });

    const parsed = parseClassifyResult(raw, inventory);
    expect(parsed.domain).toBe('judge');
    expect(parsed.corpusId).toBe('comprehensive_rules');
    expect(parsed.questionKind).toBe('rule_interpretation');

    const intent = toIntentResult(parsed);
    expect(intent.language.code).toBe('pt');
    expect(intent.questionKind).toBe('rule_interpretation');
    expect(intent.language.displayName.toLowerCase()).toContain('portuguese');
  });

  it('defaults missing questionKind to rule_interpretation', () => {
    const parsed = parseClassifyResult(
      JSON.stringify({
        languageCode: 'en',
        languageConfidence: 1,
        domain: 'judge',
        confidence: 0.9,
        needsClarify: false,
        questions: [],
        assumptions: [],
        corpusId: 'comprehensive_rules',
      }),
      inventory,
    );
    expect(parsed.questionKind).toBe('rule_interpretation');
  });

  it('normalizes ISO 639-2 languageCode por to pt', () => {
    const parsed = parseClassifyResult(
      JSON.stringify({
        languageCode: 'por',
        languageConfidence: 0.95,
        domain: 'judge',
        confidence: 0.9,
        questionKind: 'state_resolution',
        needsClarify: false,
        questions: [],
        assumptions: [],
        corpusId: 'comprehensive_rules',
      }),
      inventory,
    );
    expect(parsed.languageCode).toBe('pt');
    expect(parsed.questionKind).toBe('state_resolution');
    expect(toIntentResult(parsed).language.code).toBe('pt');
  });

  it('rejects invalid domain', () => {
    expect(() =>
      parseClassifyResult(
        JSON.stringify({
          languageCode: 'en',
          languageConfidence: 1,
          domain: 'weather',
          confidence: 1,
          needsClarify: false,
          questions: [],
          assumptions: [],
          corpusId: null,
        }),
        inventory,
      ),
    ).toThrow(ClassifyParseError);
  });

  it('extracts JSON object from surrounding prose', () => {
    const parsed = parseClassifyResult(
      'Sure.\n{"languageCode":"en","languageConfidence":1,"domain":"out_of_scope","confidence":0.9,"needsClarify":false,"questions":[],"assumptions":[],"corpusId":null}\n',
      inventory,
    );
    expect(parsed.domain).toBe('out_of_scope');
  });

  it('parses citations JSON', () => {
    expect(
      parseCitationsResult(
        '{"citations":["CR 608.2b","Oracle: Path to Exile"]}',
      ),
    ).toEqual(['CR 608.2b', 'Oracle: Path to Exile']);
  });

  it('builds a safe fallback to judge with first corpus', () => {
    const fallback = safeClassifyFallback({
      corpora: ['comprehensive_rules'],
    });
    expect(fallback.usedFallback).toBe(true);
    expect(fallback.domain).toBe('judge');
    expect(fallback.language.code).toBe('und');
    expect(fallback.corpusId).toBe('comprehensive_rules');
  });
});
