import { buildGameStateFromBoardExtract } from '../game-state/board-extract';
import { canResolveGameState } from '../game-state/can-resolve';
import { resolveSituational } from '../game-state/resolver/resolve-situational';
import {
  applyOverlay,
  proposeCombatRolesHypothesis,
} from './hypothesis-overlay';

describe('hypothesis-overlay', () => {
  it('keeps canonical canResolve false and combat null for enfrentando', () => {
    const built = buildGameStateFromBoardExtract({
      message:
        'Uma 2/2 e uma 1/1 com golpe duplo se enfrentando em combate. O que acontece?',
      questionKind: 'state_resolution',
      keywordPhrases: ['golpe duplo'],
      cardNames: [],
      cards: [],
    });
    expect(canResolveGameState(built.state).canResolve).toBe(false);
    expect(built.state.combat).toBeNull();
    expect(
      built.state.meta.unknownSlots.some((s) => s.id === 'combat_roles'),
    ).toBe(true);

    const overlay = proposeCombatRolesHypothesis(built.state);
    expect(overlay).not.toBeNull();
    expect(overlay!.hypotheses[0].status).toBe('hypothesis');
    expect(overlay!.hypotheses[0].impact).toBe('decisive');

    const simulated = applyOverlay(built.state, overlay!);
    expect(built.state.combat).toBeNull();
    expect(canResolveGameState(built.state).canResolve).toBe(false);
    expect(simulated.combat).not.toBeNull();
    expect(canResolveGameState(simulated).canResolve).toBe(true);

    const trail = resolveSituational(simulated);
    expect(trail.outcome).toBe('answered');
  });

  it('does not propose overlay when roles are already explicit', () => {
    const built = buildGameStateFromBoardExtract({
      message:
        'A 2/2 attacks and a 1/1 with double strike blocks. What happens?',
      questionKind: 'state_resolution',
      keywordPhrases: ['double strike'],
      cardNames: [],
      cards: [],
    });
    expect(proposeCombatRolesHypothesis(built.state)).toBeNull();
  });
});
