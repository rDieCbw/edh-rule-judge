import { mergeGameStateIntoAmbiguity } from './merge-ambiguity';
import { createEmptyGameState } from './game-state.defaults';

describe('mergeGameStateIntoAmbiguity', () => {
  it('does not force clarify when only defaults/assumptions', () => {
    const state = createEmptyGameState();
    const amb = mergeGameStateIntoAmbiguity(
      { needsClarify: false, questions: [], assumptions: [] },
      state,
    );
    expect(amb.needsClarify).toBe(false);
    expect(amb.assumptions.length).toBeGreaterThan(0);
  });

  it('feeds unknownSlots into missingSlots and questions', () => {
    const state = createEmptyGameState();
    state.meta.unknownSlots = [
      {
        id: 'combat_map',
        question: 'Who is attacking?',
        reason: 'Decisive',
      },
    ];
    const amb = mergeGameStateIntoAmbiguity(
      { needsClarify: false, questions: [], assumptions: [] },
      state,
    );
    expect(amb.needsClarify).toBe(true);
    expect(amb.missingSlots).toContain('combat_map');
    expect(amb.questions).toContain('Who is attacking?');
  });
});
