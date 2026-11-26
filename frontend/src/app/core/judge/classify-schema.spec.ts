import {
  ClassifyParseError,
  parseCitationsResult,
  parseClassifyResult,
  safeClassifyFallback,
  toIntentResult,
} from './classify-schema';

describe('classify-schema', () => {
  const inventory = {
    tools: new Set([
      'search_local_rules',
      'get_card_by_name',
      'search_combos',
    ]),
    corpora: new Set(['comprehensive_rules']),
  };

  it('parses a valid classify payload and drops unknown tools', () => {
    const raw = JSON.stringify({
      languageCode: 'pt',
      languageConfidence: 0.9,
      domain: 'rules',
      confidence: 0.8,
      needsClarify: false,
      questions: [],
      assumptions: ['Using current Oracle text.'],
      toolAllowlist: ['search_local_rules', 'invented_tool'],
      corpusId: 'comprehensive_rules',
      includeSpellbook: false,
      ruleIds: ['100.1a'],
    });

    const parsed = parseClassifyResult(raw, inventory);
    expect(parsed.domain).toBe('rules');
    expect(parsed.toolAllowlist).toEqual(['search_local_rules']);
    expect(parsed.ruleIds).toEqual(['100.1a']);
    expect(parsed.corpusId).toBe('comprehensive_rules');

    const intent = toIntentResult(parsed);
    expect(intent.language.code).toBe('pt');
    expect(intent.language.displayName.toLowerCase()).toContain('portuguese');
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
          toolAllowlist: [],
          corpusId: null,
          includeSpellbook: false,
          ruleIds: [],
        }),
        inventory,
      ),
    ).toThrow(ClassifyParseError);
  });

  it('extracts JSON object from surrounding prose', () => {
    const parsed = parseClassifyResult(
      'Sure.\n{"languageCode":"en","languageConfidence":1,"domain":"out_of_scope","confidence":0.9,"needsClarify":false,"questions":[],"assumptions":[],"toolAllowlist":[],"corpusId":null,"includeSpellbook":false,"ruleIds":[]}\n',
      inventory,
    );
    expect(parsed.domain).toBe('out_of_scope');
  });

  it('parses citations JSON', () => {
    expect(
      parseCitationsResult('{"citations":["CR 608.2b","Oracle: Path to Exile"]}'),
    ).toEqual(['CR 608.2b', 'Oracle: Path to Exile']);
  });

  it('builds a safe fallback with all inventory tools', () => {
    const fallback = safeClassifyFallback({
      tools: ['search_local_rules', 'search_combos'],
      corpora: ['comprehensive_rules'],
    });
    expect(fallback.usedFallback).toBe(true);
    expect(fallback.domain).toBe('rules');
    expect(fallback.language.code).toBe('und');
    expect(fallback.toolAllowlist).toEqual([
      'search_local_rules',
      'search_combos',
    ]);
    expect(fallback.corpusId).toBe('comprehensive_rules');
  });
});
