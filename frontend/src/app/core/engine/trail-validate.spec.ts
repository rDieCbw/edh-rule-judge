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

  it('rejects first_strike_damage dealer without first/double strike on initial state', () => {
    const initial = structuredClone(combatDamageTwoStepsFixture);
    // Plain blocker — no first/double strike.
    initial.objects = initial.objects.map((o) =>
      o.objectId === 'blk1'
        ? {
            ...o,
            card: { ...o.card, keywords: [], oracleText: '' },
          }
        : {
            ...o,
            card: {
              ...o.card,
              keywords: ['First strike'],
              oracleText: 'First strike',
            },
          },
    );
    const trail = resolveSituational(initial);
    expect(trail.outcome).toBe('answered');
    expect(validateResolutionTrail(initial, trail).ok).toBe(true);

    const forged = {
      ...trail,
      steps: [
        {
          id: 'bad_fs',
          kind: 'tba' as const,
          summary: 'Combat damage dealt (first_strike_damage): forged',
          ruleRefs: ['510.2'],
          mutation: {
            type: 'damage_dealt' as const,
            step: 'first_strike_damage' as const,
            dealers: ['atk1', 'blk1'],
            damageEvents: [
              { from: 'atk1', to: 'blk1', amount: 2 },
              { from: 'blk1', to: 'atk1', amount: 1 },
            ],
          },
        },
      ],
    };
    const check = validateResolutionTrail(initial, forged);
    expect(check.ok).toBe(false);
    expect(
      check.reasons.some((r) =>
        r.includes('blk1') && r.includes('first_strike_damage'),
      ),
    ).toBe(true);
  });
});
