import { combatDamageTwoStepsFixture } from './fixtures/combat-damage-two-steps';
import { createEmptyGameState } from './game-state.defaults';
import { validateGameState } from './game-state.schema';

describe('validateGameState', () => {
  it('accepts createEmptyGameState', () => {
    const result = validateGameState(createEmptyGameState());
    expect(result.ok).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it('accepts combat contract fixture', () => {
    const result = validateGameState(combatDamageTwoStepsFixture);
    expect(result.ok).toBe(true);
  });

  it('rejects missing players', () => {
    const bad = { ...createEmptyGameState(), players: [] };
    const result = validateGameState(bad);
    expect(result.ok).toBe(false);
    expect(result.errors.some((e) => e.includes('players'))).toBe(true);
  });

  it('rejects zone membership without object', () => {
    const state = createEmptyGameState();
    state.players[0].zones.battlefield = ['missing'];
    const result = validateGameState(state);
    expect(result.ok).toBe(false);
  });
});
