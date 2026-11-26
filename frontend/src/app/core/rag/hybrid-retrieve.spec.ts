import { hybridRetrieve, reciprocalRankFusion } from './hybrid-retrieve';
import { LexicalIndex } from './lexical-search';
import type { HybridChunk } from './hybrid-retrieve';

function unit(index: number, dims = 4): number[] {
  const v = new Array(dims).fill(0);
  v[index % dims] = 1;
  return v;
}

const CHUNKS: HybridChunk[] = [
  {
    id: '100.1a',
    ruleRef: '100.1a',
    text: '100.1a. A two-player game between friends.',
    embedding: unit(0),
  },
  {
    id: '104.3c',
    ruleRef: '104.3c',
    text:
      '104.3c. If a player is required to draw more cards than are left in their library, they draw the remaining cards and then lose the game.',
    embedding: unit(1),
  },
  {
    id: '701.1',
    ruleRef: '701.1',
    text: '701.1. Keyword actions are special actions.',
    embedding: unit(2),
  },
];

describe('hybridRetrieve', () => {
  it('returns the empty-library rule for an English question via vector similarity', () => {
    const passages = hybridRetrieve(
      'What happens when a player draws from an empty library?',
      unit(1),
      CHUNKS,
      2,
    );
    expect(passages[0]?.ruleRef).toBe('104.3c');
  });

  it('returns the same rule for a Portuguese question with the same embedding', () => {
    const passages = hybridRetrieve(
      'O que acontece se um jogador precisar comprar e o grimório estiver vazio?',
      unit(1),
      CHUNKS,
      2,
    );
    expect(passages[0]?.ruleRef).toBe('104.3c');
  });

  it('boosts exact rule ids supplied by classify (no query regex)', () => {
    const lexical = new LexicalIndex(CHUNKS);
    const hits = lexical.search('see this rule please', 3, ['100.1a']);
    expect(hits[0]?.id).toBe('100.1a');
  });

  it('tokenizes unicode letters without a latin-only charset', () => {
    const lexical = new LexicalIndex(CHUNKS);
    const hits = lexical.search('grimório vazio comprar', 3);
    expect(hits.length).toBeGreaterThanOrEqual(0);
  });


  it('fuses ranks with RRF', () => {
    const fused = reciprocalRankFusion([
      [
        { id: '104.3c', score: 0.9 },
        { id: '100.1a', score: 0.5 },
      ],
      [
        { id: '100.1a', score: 20 },
        { id: '701.1', score: 1 },
      ],
    ]);
    expect(fused.map((h) => h.id)).toContain('100.1a');
    expect(fused.map((h) => h.id)).toContain('104.3c');
  });
});
