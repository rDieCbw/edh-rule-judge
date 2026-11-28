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

  it('warns when REQUIRES_CHECK refs are not cited (8acf45d1)', () => {
    const result = validateCitationsByTier({
      citations: ['CR 702.4'],
      seeds: ['702.4'],
      ruleSet: nodes(['702.4', '704.5', '704.5f', '510.2']),
      reachByRef: {
        '702.4': 'seed',
        '704.5': 'requires_check',
        '704.5f': 'requires_check',
        '510.2': 'requires_check',
      },
      hints: { queryText: 'double strike damage', preferredRuleRefs: ['702.4'] },
    });
    expect(result.citationWarning).toBe('missing_requires_check_citations');
  });

  it('clears warning when core and REQUIRES_CHECK are cited', () => {
    const result = validateCitationsByTier({
      citations: ['CR 702.4', 'CR 704.5', 'CR 704.5f', 'CR 510.2'],
      seeds: ['702.4'],
      ruleSet: nodes(['702.4', '704.5', '704.5f', '510.2']),
      reachByRef: {
        '702.4': 'seed',
        '704.5': 'requires_check',
        '704.5f': 'requires_check',
        '510.2': 'requires_check',
      },
      hints: { queryText: 'double strike damage', preferredRuleRefs: ['702.4'] },
    });
    expect(result.citationWarning).toBeNull();
  });

  it('accepts child citation as covering header REQUIRES_CHECK', () => {
    const result = validateCitationsByTier({
      citations: ['CR 702.4', 'CR 704.5f', 'CR 510.2'],
      seeds: ['702.4'],
      ruleSet: nodes(['702.4', '704.5', '704.5f', '510.2']),
      reachByRef: {
        '702.4': 'seed',
        '704.5': 'requires_check',
        '704.5f': 'requires_check',
        '510.2': 'requires_check',
      },
      hints: { queryText: 'double strike damage', preferredRuleRefs: ['702.4'] },
    });
    expect(result.citationWarning).toBeNull();
  });
});
