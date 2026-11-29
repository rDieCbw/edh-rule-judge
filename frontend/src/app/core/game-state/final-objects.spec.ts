import { combatDamageTwoStepsFixture } from './fixtures/combat-damage-two-steps';
import { cloneGameState } from './game-state.defaults';
import { compactFinalObjects } from './final-objects';
import { resolveSituational } from './resolver/resolve-situational';

describe('compactFinalObjects', () => {
  it('exposes zone and damageMarked after combat resolve', () => {
    const trail = resolveSituational(cloneGameState(combatDamageTwoStepsFixture));
    expect(trail.outcome).toBe('answered');
    const snap = compactFinalObjects(trail.finalState);
    // Attacker stays on BF with marked damage; destroyed blocker is in GY
    // (damageMarked clears on zone change — lethal amount is on the zone_change mutation).
    expect(snap).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          objectId: 'atk1',
          zone: 'battlefield',
          damageMarked: 1,
        }),
        expect.objectContaining({
          objectId: 'blk1',
          zone: 'graveyard',
          damageMarked: 0,
        }),
      ]),
    );
    const lethal = trail.steps.find(
      (s) => s.kind === 'sba' && s.ruleRefs.includes('704.5g'),
    );
    expect(
      (lethal?.mutation as { damageMarked?: number })?.damageMarked,
    ).toBe(2);
  });
});
