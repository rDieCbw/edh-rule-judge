import { combatDamageTwoStepsFixture } from '../fixtures/combat-damage-two-steps';
import { cloneGameState } from '../game-state.defaults';
import type { GameObject, GameState } from '../game-state.types';
import { validateGameState } from '../game-state.schema';
import { eligibleCombatDamageDealers } from './combat-damage';
import {
  preScanUnsupported,
  resolveSituational,
} from './resolve-situational';

function withKeywords(
  state: GameState,
  map: Record<string, string[]>,
): GameState {
  const next = cloneGameState(state);
  next.objects = next.objects.map((o: GameObject) => {
    const kws = map[o.objectId];
    if (!kws) {
      return o;
    }
    return {
      ...o,
      card: {
        ...o.card,
        keywords: kws,
        oracleText: kws.join(', '),
      },
    };
  });
  return next;
}

describe('resolveSituational (generic TBA/SBA)', () => {
  it('validates combat fixture shape', () => {
    expect(validateGameState(combatDamageTwoStepsFixture).ok).toBe(true);
  });

  it('selects dealers from object ability data per step', () => {
    const state = combatDamageTwoStepsFixture;
    // Both have double strike → both eligible in first-strike and combat damage steps.
    expect(eligibleCombatDamageDealers(state, 'first_strike_damage').sort()).toEqual(
      ['atk1', 'blk1'].sort(),
    );
    expect(eligibleCombatDamageDealers(state, 'combat_damage').sort()).toEqual(
      ['atk1', 'blk1'].sort(),
    );
  });

  it('FS attacker vs plain blocker: only attacker deals in first-strike step', () => {
    const state = withKeywords(combatDamageTwoStepsFixture, {
      atk1: ['First strike'],
      blk1: [],
    });
    // Fixture is 2/2 vs 1/1 — FS lethal before blocker deals.
    expect(eligibleCombatDamageDealers(state, 'first_strike_damage')).toEqual([
      'atk1',
    ]);
    expect(eligibleCombatDamageDealers(state, 'combat_damage')).toEqual([
      'blk1',
    ]);

    const trail = resolveSituational(state);
    expect(trail.outcome).toBe('answered');
    expect(trail.citedRuleRefs).toContain('702.7b');

    const firstTba = trail.steps.find(
      (s) =>
        s.kind === 'tba' &&
        s.summary.includes('first_strike_damage') &&
        (s.mutation as { type?: string })?.type === 'damage_dealt',
    );
    expect(firstTba?.ruleRefs).toContain('702.7b');
    const dealers = (firstTba!.mutation as { dealers: string[] }).dealers;
    expect(dealers).toEqual(['atk1']);
    expect(
      trail.finalState.objects.find((o) => o.objectId === 'blk1')?.zone,
    ).toBe('graveyard');
    expect(
      trail.finalState.objects.find((o) => o.objectId === 'atk1')?.zone,
    ).toBe('battlefield');
  });

  it('FS attacker vs DT blocker: attacker survives; blocker dies after first-strike damage', () => {
    const state = withKeywords(combatDamageTwoStepsFixture, {
      atk1: ['First strike'],
      blk1: ['Deathtouch'],
    });
    expect(eligibleCombatDamageDealers(state, 'first_strike_damage')).toEqual([
      'atk1',
    ]);

    const trail = resolveSituational(state);
    expect(trail.outcome).toBe('answered');
    expect(trail.citedRuleRefs).toContain('702.7b');
    expect(trail.citedRuleRefs).toContain('704.5g');

    const firstTba = trail.steps.find(
      (s) =>
        s.kind === 'tba' &&
        s.summary.includes('first_strike_damage') &&
        (s.mutation as { type?: string })?.type === 'damage_dealt',
    );
    expect((firstTba!.mutation as { dealers: string[] }).dealers).toEqual([
      'atk1',
    ]);
    expect(
      trail.finalState.objects.find((o) => o.objectId === 'blk1')?.zone,
    ).toBe('graveyard');
    expect(
      trail.finalState.objects.find((o) => o.objectId === 'atk1')?.zone,
    ).toBe('battlefield');
    // Blocker never dealt — attacker should have no marked damage from combat.
    expect(
      trail.finalState.objects.find((o) => o.objectId === 'atk1')?.damageMarked,
    ).toBe(0);
  });

  it('DT attacker vs FS blocker: blocker deals first; attacker dies', () => {
    // 1/1 vs 1/1 so first-strike damage from the blocker is lethal.
    let state = withKeywords(combatDamageTwoStepsFixture, {
      atk1: ['Deathtouch'],
      blk1: ['First strike'],
    });
    state = {
      ...state,
      objects: state.objects.map((o) =>
        o.objectId === 'atk1'
          ? {
              ...o,
              card: { ...o.card, power: '1', toughness: '1' },
            }
          : o,
      ),
    };
    expect(eligibleCombatDamageDealers(state, 'first_strike_damage')).toEqual([
      'blk1',
    ]);

    const trail = resolveSituational(state);
    expect(trail.outcome).toBe('answered');
    expect(trail.citedRuleRefs).toContain('702.7b');
    expect(
      trail.finalState.objects.find((o) => o.objectId === 'atk1')?.zone,
    ).toBe('graveyard');
    expect(
      trail.finalState.objects.find((o) => o.objectId === 'blk1')?.zone,
    ).toBe('battlefield');
  });

  it('FS×FS: both deal in first-strike step; neither in normal combat damage', () => {
    const state = withKeywords(combatDamageTwoStepsFixture, {
      atk1: ['First strike'],
      blk1: ['First strike'],
    });
    expect(eligibleCombatDamageDealers(state, 'first_strike_damage').sort()).toEqual(
      ['atk1', 'blk1'].sort(),
    );
    expect(eligibleCombatDamageDealers(state, 'combat_damage')).toEqual([]);

    const trail = resolveSituational(state);
    expect(trail.outcome).toBe('answered');
    expect(trail.citedRuleRefs).toContain('702.7b');
    const firstTba = trail.steps.find(
      (s) =>
        s.kind === 'tba' &&
        s.summary.includes('first_strike_damage') &&
        (s.mutation as { type?: string })?.type === 'damage_dealt',
    );
    expect(
      [...(firstTba!.mutation as { dealers: string[] }).dealers].sort(),
    ).toEqual(['atk1', 'blk1'].sort());
  });

  it('runs two combat damage TBAs; lethal SBA removes blocker; no extra player damage', () => {
    const initial = cloneGameState(combatDamageTwoStepsFixture);
    const lifeBefore = initial.players.find((p) => p.id === 'p1')!.life;
    const trail = resolveSituational(initial);
    expect(trail.outcome).toBe('answered');
    expect(trail.citedRuleRefs).toContain('510.2');
    expect(trail.citedRuleRefs).toContain('704.5g');
    expect(trail.citedRuleRefs).not.toContain('500.1');

    const blocker = trail.finalState.objects.find((o) => o.objectId === 'blk1');
    expect(blocker?.zone).toBe('graveyard');

    const attacker = trail.finalState.objects.find((o) => o.objectId === 'atk1');
    expect(attacker?.zone).toBe('battlefield');
    expect(attacker?.damageMarked).toBe(1);

    // Blocked without trample: second damage step does not hit the player.
    const lifeAfter = trail.finalState.players.find((p) => p.id === 'p1')!.life;
    expect(lifeAfter).toBe(lifeBefore);

    const tbaCount = trail.steps.filter((s) => s.kind === 'tba').length;
    expect(tbaCount).toBeGreaterThanOrEqual(2);

    // Priority window (510.3) between damage steps; players pass in v0.
    const priorityIdx = trail.steps.findIndex((s) => s.kind === 'priority');
    expect(priorityIdx).toBeGreaterThanOrEqual(0);
    expect(trail.citedRuleRefs).toContain('510.3');
    const tbaIndexes = trail.steps
      .map((s, i) => (s.kind === 'tba' ? i : -1))
      .filter((i) => i >= 0);
    expect(tbaIndexes.length).toBeGreaterThanOrEqual(2);
    expect(priorityIdx).toBeGreaterThan(tbaIndexes[0]);
    expect(priorityIdx).toBeLessThan(tbaIndexes[1]);

    const firstTba = trail.steps.find(
      (s) =>
        s.kind === 'tba' &&
        s.summary.includes('first_strike_damage') &&
        (s.mutation as { type?: string })?.type === 'damage_dealt',
    );
    const damageMut = firstTba?.mutation as {
      objectDamageAfter?: Array<{ objectId: string; damageMarked: number }>;
    };
    expect(damageMut.objectDamageAfter?.some((o) => o.objectId === 'atk1')).toBe(
      true,
    );
    expect(damageMut.objectDamageAfter?.some((o) => o.objectId === 'blk1')).toBe(
      true,
    );
  });

  it('fails explicitly on pending triggers', () => {
    const state = cloneGameState(combatDamageTwoStepsFixture);
    state.pendingTriggers = [
      {
        id: 't1',
        sourceObjectId: 'atk1',
        controllerId: 'p0',
        summary: 'When ~ dies, draw a card',
      },
    ];
    const trail = resolveSituational(state);
    expect(trail.outcome).toBe('unsupported_effect');
    expect(trail.unsupportedReason).toBe('pending_triggers');
  });

  it('fails explicitly on unknownSlots', () => {
    const state = cloneGameState(combatDamageTwoStepsFixture);
    state.meta.unknownSlots = [
      {
        id: 'damage_marked',
        question: 'How much damage is marked?',
        reason: 'Bifurcates lethal',
      },
    ];
    expect(resolveSituational(state).outcome).toBe('insufficient_state');
  });

  it('preScan rejects unsupported continuous effect types', () => {
    const state = cloneGameState(combatDamageTwoStepsFixture);
    state.continuousEffects = [
      {
        id: 'ce1',
        sourceObjectId: 'atk1',
        duration: 'while_on_battlefield',
        timestamp: 1,
        effect: { type: 'unsupported', summary: 'complex layer' },
      },
    ];
    expect(preScanUnsupported(state)).toContain('continuous_effect');
  });
});
