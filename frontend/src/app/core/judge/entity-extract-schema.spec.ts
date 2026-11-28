import {
  emptyEntityExtract,
  parseEntityExtractResult,
  planResearchCalls,
} from './entity-extract-schema';

describe('entity-extract-schema', () => {
  const tools = new Set(['lookup_glossary', 'get_card_by_name', 'get_catalog']);

  it('parses research calls and drops unknown tools', () => {
    const parsed = parseEntityExtractResult(
      JSON.stringify({
        cardNames: [],
        keywordPhrases: ['iniciativa'],
        abilityPhrases: [],
        needsClarify: false,
        questions: [],
        researchCalls: [
          {
            name: 'lookup_glossary',
            args: { term: 'iniciativa', language: 'pt' },
          },
          { name: 'evil_tool', args: {} },
        ],
      }),
      tools,
    );
    expect(parsed.keywordPhrases).toEqual(['iniciativa']);
    expect(parsed.researchCalls).toEqual([
      {
        name: 'lookup_glossary',
        args: { term: 'iniciativa', language: 'pt' },
      },
    ]);
  });

  it('plans glossary for all candidate terms without static card lookups', () => {
    const planned = planResearchCalls(
      {
        cardNames: ['iniciativa', 'Raio Relâmpago'],
        keywordPhrases: ['deathtouch'],
        abilityPhrases: [],
        needsClarify: false,
        questions: [],
        researchCalls: [
          { name: 'get_card_by_name', args: { fuzzy: 'iniciativa' } },
          { name: 'get_catalog', args: { name: 'keyword-abilities' } },
        ],
      },
      { languageCode: 'pt', availableTools: tools },
    );

    expect(planned.researchCalls.map((c) => c.name)).toEqual([
      'lookup_glossary',
      'lookup_glossary',
      'lookup_glossary',
      'get_catalog',
    ]);
    expect(
      planned.researchCalls.some((c) => c.name === 'get_card_by_name'),
    ).toBe(false);
    expect(planned.researchCalls.map((c) => c.args['term'])).toEqual(
      expect.arrayContaining(['iniciativa', 'Raio Relâmpago', 'deathtouch']),
    );
  });

  it('normalizes por to pt on glossary research args', () => {
    const planned = planResearchCalls(
      {
        cardNames: [],
        keywordPhrases: ['deathtouch'],
        abilityPhrases: [],
        needsClarify: false,
        questions: [],
        researchCalls: [],
      },
      {
        languageCode: 'por',
        availableTools: new Set(['lookup_glossary']),
      },
    );
    expect(planned.researchCalls[0]?.args['language']).toBe('pt');
  });

  it('returns empty payload helper', () => {
    expect(emptyEntityExtract().researchCalls).toEqual([]);
  });
});
