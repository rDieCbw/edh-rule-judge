/**
 * Contract: Rules Engine schedules SBAs natively (704.3), not via requires_check.
 */
import { createEmptyGameState } from '../game-state/game-state.defaults';
import { stabilizeGame } from './sba/stabilize';

describe('Rules Engine independence from requires_check', () => {
  it('stabilizeGame runs without a rules graph', () => {
    const state = createEmptyGameState({
      questionGoal: { kind: 'sba_outcome', summary: 'test' },
    });
    const result = stabilizeGame(state);
    expect(result.state).toBeTruthy();
    expect(Array.isArray(result.steps)).toBe(true);
  });
});
