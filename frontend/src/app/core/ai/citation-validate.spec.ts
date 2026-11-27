import { validateCitationsByTier } from './citation-validate';
import type { RulesGraphNode } from '../rag';

const nodes = (refs: string[]): RulesGraphNode[] =>
  refs.map((ruleRef) => ({
    ruleRef,
    text:
      ruleRef === 'R2'
        ? 'Peripheral node mentioning special_hint_token only.'
        : `Core-ish text for ${ruleRef}`,
    parentRef: null,
    subrules: [],
    references: [],
    overrides: [],
    layer: null,
  }));

describe('validateCitationsByTier', () => {
  it('keeps core citations and drops peripheral without hint', () => {
    const result = validateCitationsByTier({
      citations: ['CR S', 'CR R2'],
      seeds: ['S'],
      ruleSet: nodes(['S', 'S.b', 'R1', 'R2']),
      reachByRef: {
        S: 'seed',
        'S.b': 'part_of',
        R1: 'ref_from_seed',
        R2: 'ref_peripheral',
      },
      hints: { queryText: 'alpha question', englishCanonicals: ['alpha'] },
    });
    expect(result.citations).toEqual(['CR S']);
    expect(result.rejected).toEqual(['CR R2']);
    expect(result.citationWarning).toBeNull();
  });

  it('keeps peripheral citation when hint overlaps node text', () => {
    const result = validateCitationsByTier({
      citations: ['CR R2'],
      seeds: ['S'],
      ruleSet: nodes(['S', 'R2']),
      reachByRef: { S: 'seed', R2: 'ref_peripheral' },
      hints: {
        queryText: 'special_hint_token',
        englishCanonicals: ['special_hint_token'],
      },
    });
    expect(result.citations).toEqual(['CR R2']);
    expect(result.rejected).toEqual([]);
  });

  it('warns when seeds exist but no core citation remains', () => {
    const result = validateCitationsByTier({
      citations: ['CR R2'],
      seeds: ['S'],
      ruleSet: nodes(['S', 'R2']),
      reachByRef: { S: 'seed', R2: 'ref_peripheral' },
      hints: { queryText: 'unrelated', englishCanonicals: ['unrelated'] },
    });
    expect(result.citations).toEqual([]);
    expect(result.citationWarning).toBe('no_core_citations');
  });
});
