import { buildGameStateFromBoardExtract } from './board-extract';
import {
  canResolveGameState,
  scrubAssumptionsAgainstUnknownSlots,
} from './can-resolve';
import { createEmptyGameState } from './game-state.defaults';

describe('canResolveGameState', () => {
  it('blocks resolve when combat_roles is unknown', () => {
    const built = buildGameStateFromBoardExtract({
      message: 'Uma 2/2 e uma 1/1 se enfrentando em combate.',
      questionKind: 'state_resolution',
    });
    const gate = canResolveGameState(built.state);
    expect(gate.canResolve).toBe(false);
    expect(gate.decisiveSlots.some((s) => s.id === 'combat_roles')).toBe(true);
  });

  it('allows resolve for explicit attack/block', () => {
    const built = buildGameStateFromBoardExtract({
      message:
        'A 2/2 with double strike is attacking and blocked by a 1/1 with double strike.',
      questionKind: 'state_resolution',
      keywordPhrases: ['Double strike'],
    });
    expect(canResolveGameState(built.state).canResolve).toBe(true);
  });

  it('scrubs contradictory classify assumptions', () => {
    const scrubbed = scrubAssumptionsAgainstUnknownSlots(
      ['The two creatures are both attacking and defending.'],
      [{ id: 'combat_roles', question: 'Who attacks?', reason: 'test' }],
    );
    expect(scrubbed).toEqual([]);
  });

  it('does not assume unmentioned zones are empty', () => {
    const state = createEmptyGameState();
    expect(
      state.meta.assumptions.some((a) =>
        a.toLowerCase().includes('unmentioned zones'),
      ),
    ).toBe(false);
    expect(
      state.meta.assumptions.some((a) =>
        a.toLowerCase().includes('no combat unless'),
      ),
    ).toBe(false);
  });
});
