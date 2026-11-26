import type { ComprehensiveRulesDocument } from '../api/types';
import { chunkComprehensiveRules, formatRuleEmbedText } from './rules-chunker';

const FIXTURE: ComprehensiveRulesDocument = {
  metadata: {
    version: '2026-11-06',
    published_at: '2026-11-06',
    source_name: 'CR',
    source_url: 'https://example.test',
    rule_count: 5,
    section_count: 1,
  },
  sections: [
    {
      section_id: '1',
      title: 'Game Concepts',
      parent_section_id: null,
      subsection_ids: ['100'],
    },
  ],
  rules: [
    {
      rule_id: '100',
      text: 'General',
      section_id: '100',
      parent_id: null,
      children_ids: ['100.1'],
      examples: [],
      cross_references: [],
      depth: 1,
    },
    {
      rule_id: '100.1',
      text: 'These Magic rules apply.',
      section_id: '100',
      parent_id: '100',
      children_ids: ['100.1a'],
      examples: [],
      cross_references: [],
      depth: 2,
    },
    {
      rule_id: '100.1a',
      text: 'A two-player game.',
      section_id: '100',
      parent_id: '100.1',
      children_ids: [],
      examples: ['Alice and Bob play.'],
      cross_references: ['104.1'],
      depth: 3,
    },
    {
      rule_id: '104.3c',
      text:
        'If a player is required to draw more cards than are left in their library, they draw the remaining cards and then lose the game.',
      section_id: '104',
      parent_id: '104.3',
      children_ids: [],
      examples: [],
      cross_references: [],
      depth: 3,
    },
  ],
};

describe('chunkComprehensiveRules', () => {
  it('skips depth-1 chapters and preserves rule ids / examples', () => {
    const chunks = chunkComprehensiveRules(FIXTURE, 'test-model');
    expect(chunks.map((c) => c.id)).toEqual(['100.1', '100.1a', '104.3c']);
    expect(chunks.every((c) => c.ruleRef === c.id)).toBe(true);
    expect(chunks.every((c) => c.corpusVersion === '2026-11-06')).toBe(true);

    const lettered = chunks.find((c) => c.id === '100.1a')!;
    expect(lettered.text).toContain('100.1a.');
    expect(lettered.text).toContain('Example: Alice and Bob play.');
    expect(lettered.crossReferences).toEqual(['104.1']);
  });

  it('formatRuleEmbedText includes rule id prefix', () => {
    expect(
      formatRuleEmbedText({
        rule_id: '101.2',
        text: 'When rules conflict.',
        section_id: '101',
        parent_id: '101',
        children_ids: [],
        examples: [],
        cross_references: [],
        depth: 2,
      }),
    ).toBe('101.2. When rules conflict.');
  });
});
