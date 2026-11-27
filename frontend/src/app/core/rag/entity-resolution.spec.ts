import { resolveEntityBuckets } from './entity-resolution';

describe('resolveEntityBuckets', () => {
  it('marks descriptive cardNames containing keywords and skips card lookup', () => {
    const result = resolveEntityBuckets({
      cardNames: ['Bicho com iniciativa', 'Lightning Bolt'],
      keywordPhrases: ['iniciativa', 'deathtouch'],
      abilityPhrases: [],
    });
    expect(result.cardNamesForLookup).toEqual(['Lightning Bolt']);
    expect(
      result.decompositions.find((d) => d.phrase === 'Bicho com iniciativa')
        ?.resolvedAs,
    ).toBe('descriptive');
    expect(result.keywordsToEnsure).toEqual(
      expect.arrayContaining(['iniciativa', 'deathtouch']),
    );
  });
});
