import { ambiguityFromClassify } from './ambiguity';

describe('ambiguityFromClassify', () => {
  it('copies structured classify fields without lexical heuristics', () => {
    const result = ambiguityFromClassify({
      needsClarify: true,
      questions: ['What is the exact card name?'],
      assumptions: ['Assuming CR unless stated otherwise.'],
    });
    expect(result.needsClarify).toBe(true);
    expect(result.questions).toEqual(['What is the exact card name?']);
    expect(result.assumptions).toHaveLength(1);
  });

  it('returns empty lists when classify says no clarify', () => {
    const result = ambiguityFromClassify({
      needsClarify: false,
      questions: [],
      assumptions: [],
    });
    expect(result.needsClarify).toBe(false);
    expect(result.questions).toEqual([]);
  });
});
