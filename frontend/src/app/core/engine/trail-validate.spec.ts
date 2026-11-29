import { combatDamageTwoStepsFixture } from '../game-state/fixtures/combat-damage-two-steps';
import { resolveSituational } from '../game-state/resolver/resolve-situational';
import { validateResolutionTrail } from './trail-validate';

describe('validateResolutionTrail', () => {
  it('accepts the double-strike blocked combat fixture trail', () => {
    const initial = structuredClone(combatDamageTwoStepsFixture);
    const trail = resolveSituational(initial);
    expect(trail.outcome).toBe('answered');
    const check = validateResolutionTrail(initial, trail);
    expect(check.ok).toBe(true);
  });

  it('rejects answered trail that damages the player while blocked without trample', () => {
    const initial = structuredClone(combatDamageTwoStepsFixture);
    const trail = resolveSituational(initial);
    const bad = {
      ...trail,
      steps: [
        {
          id: 'x',
          kind: 'tba' as const,
          summary: 'bad',
          ruleRefs: ['510.2'],
          mutation: {
            type: 'damage_dealt' as const,
            dealers: ['atk1'],
            damageEvents: [{ from: 'atk1', to: 'p1', amount: 2 }],
          },
        },
      ],
      finalState: {
        ...trail.finalState,
        players: trail.finalState.players.map((p) =>
          p.id === 'p1' ? { ...p, life: p.life - 2 } : p,
        ),
      },
    };
    const check = validateResolutionTrail(initial, bad);
    expect(check.ok).toBe(false);
  });
});
