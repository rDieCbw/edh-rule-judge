import { cloneGameState, findObject, placeObject } from '../game-state.defaults';
import type {
  CombatAttacker,
  GameObject,
  GameState,
  ResolutionStep,
  TurnStep,
} from '../game-state.types';

function parsePt(value: string | undefined): number | null {
  if (value === undefined || value === '' || value === '*') {
    return null;
  }
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

/** Normalized ability names present on the object (from oracle/computed data). */
export function objectAbilityNames(obj: GameObject): string[] {
  const raw = [
    ...(obj.card.keywords ?? []),
    ...(obj.computed?.keywords ?? []),
  ];
  return raw.map((k) => k.trim().toLowerCase()).filter(Boolean);
}

/** True if object data lists an ability (keyword) by name. */
export function objectHasAbility(obj: GameObject, abilityName: string): boolean {
  const want = abilityName.trim().toLowerCase();
  return objectAbilityNames(obj).some(
    (k) => k === want || k.replace(/\s+/g, '') === want.replace(/\s+/g, ''),
  );
}

export function powerOf(obj: GameObject): number {
  if (obj.computed?.power !== undefined) {
    return obj.computed.power;
  }
  return parsePt(obj.card.power) ?? 0;
}

function declaredBlockers(atk: CombatAttacker): string[] {
  if (atk.declaredBlockerIds?.length) {
    return atk.declaredBlockerIds;
  }
  return atk.blockers ?? [];
}

function attackerWasBlocked(atk: CombatAttacker): boolean {
  if (typeof atk.wasBlocked === 'boolean') {
    return atk.wasBlocked;
  }
  return declaredBlockers(atk).length > 0;
}

function defenderPlayerId(atk: CombatAttacker): string {
  if (atk.defender?.kind === 'player') {
    return atk.defender.id;
  }
  return atk.defenderId;
}

/**
 * After SBAs / zone changes: refresh currentBlockerIds; keep wasBlocked sticky.
 */
export function syncCombatBlockers(state: GameState): GameState {
  if (!state.combat) {
    return state;
  }
  const attackers = state.combat.attackers.map((atk) => {
    const declared = declaredBlockers(atk);
    const current = declared.filter((bid) => {
      const b = findObject(state, bid);
      return Boolean(b && b.zone === 'battlefield');
    });
    const wasBlocked = attackerWasBlocked(atk) || declared.length > 0;
    return {
      ...atk,
      wasBlocked,
      declaredBlockerIds: declared,
      currentBlockerIds: current,
      blockers: declared,
    };
  });
  return {
    ...state,
    combat: { ...state.combat, attackers },
  };
}

/**
 * Pure: which battlefield creatures deal combat damage in this step,
 * based on object ability data + CR step identity (not product scenario branches).
 */
export function eligibleCombatDamageDealers(
  state: GameState,
  step: TurnStep,
): string[] {
  if (step !== 'first_strike_damage' && step !== 'combat_damage') {
    return [];
  }
  if (!state.combat) {
    return [];
  }

  const combatantIds = new Set<string>();
  for (const atk of state.combat.attackers) {
    combatantIds.add(atk.attackerId);
    for (const b of declaredBlockers(atk)) {
      combatantIds.add(b);
    }
  }

  const out: string[] = [];
  for (const id of combatantIds) {
    const obj = findObject(state, id);
    if (!obj || obj.zone !== 'battlefield' || obj.status.phasedOut) {
      continue;
    }
    const first = objectHasAbility(obj, 'first strike');
    const dbl = objectHasAbility(obj, 'double strike');
    if (step === 'first_strike_damage') {
      if (first || dbl) {
        out.push(id);
      }
    } else {
      if (dbl || !first) {
        out.push(id);
      }
    }
  }
  return out;
}

function makeStep(
  summary: string,
  ruleRefs: string[],
  mutation?: ResolutionStep['mutation'],
): ResolutionStep {
  return {
    id: crypto.randomUUID(),
    kind: 'tba',
    summary,
    ruleRefs,
    mutation,
  };
}

/**
 * CR 510.1 assign + 510.2 deal — simultaneous for eligible dealers this step.
 */
export function applyCombatDamageTba(state: GameState): {
  state: GameState;
  steps: ResolutionStep[];
  applied: boolean;
} {
  const step = state.turn.step;
  if (step !== 'first_strike_damage' && step !== 'combat_damage') {
    return { state, steps: [], applied: false };
  }
  if (!state.combat) {
    return { state, steps: [], applied: false };
  }

  const dealers = new Set(eligibleCombatDamageDealers(state, step));
  if (dealers.size === 0) {
    return {
      state,
      steps: [
        makeStep(
          `No combat damage dealers eligible in ${step}`,
          ['510.2'],
          {
            type: 'damage_dealt',
            step,
            dealers: [],
            damageEvents: [],
          },
        ),
      ],
      applied: true,
    };
  }

  let next = cloneGameState(state);
  const steps: ResolutionStep[] = [];
  const damageEvents: Array<{
    from: string;
    to: string;
    amount: number;
  }> = [];

  for (const atk of state.combat.attackers) {
    const attacker = findObject(next, atk.attackerId);
    if (!attacker) {
      continue;
    }

    const declared = declaredBlockers(atk);
    const livingBlockers = (
      atk.currentBlockerIds?.length
        ? atk.currentBlockerIds
        : declared
    ).filter((bid) => {
      const b = findObject(next, bid);
      return Boolean(b && b.zone === 'battlefield');
    });
    const wasBlocked = attackerWasBlocked(atk);
    const hasTrample = objectHasAbility(attacker, 'trample');
    const defId = defenderPlayerId(atk);

    if (dealers.has(atk.attackerId)) {
      const amount = powerOf(attacker);
      if (livingBlockers.length === 0) {
        if (!wasBlocked || hasTrample) {
          const player = next.players.find((p) => p.id === defId);
          if (player && amount > 0) {
            player.life -= amount;
            damageEvents.push({
              from: atk.attackerId,
              to: defId,
              amount,
            });
          }
        }
        // Else: blocked, blockers gone, no trample → 0 (510.1c / 509.1h)
      } else {
        const targetId = livingBlockers[0];
        const blocker = findObject(next, targetId);
        if (blocker && amount > 0) {
          next = placeObject(next, {
            ...blocker,
            damageMarked: blocker.damageMarked + amount,
          });
          damageEvents.push({
            from: atk.attackerId,
            to: targetId,
            amount,
          });
        }
      }
    }

    for (const bid of livingBlockers) {
      if (!dealers.has(bid)) {
        continue;
      }
      const blocker = findObject(next, bid);
      const currentAttacker = findObject(next, atk.attackerId);
      if (
        !blocker ||
        !currentAttacker ||
        currentAttacker.zone !== 'battlefield'
      ) {
        continue;
      }
      const amount = powerOf(blocker);
      if (amount <= 0) {
        continue;
      }
      next = placeObject(next, {
        ...currentAttacker,
        damageMarked: currentAttacker.damageMarked + amount,
      });
      damageEvents.push({
        from: bid,
        to: atk.attackerId,
        amount,
      });
    }
  }

  const assignRefs = ['510.1a', '510.1c', '510.1d', '510.2'];
  if (
    state.combat.attackers.some(
      (a) => attackerWasBlocked(a) && declaredBlockers(a).length > 0,
    )
  ) {
    assignRefs.push('509.1h');
  }
  // Cite the step-filter rules whenever first/double strike gating applies.
  const anyFirst = [...dealers].some((id) => {
    const o = findObject(state, id);
    return o ? objectHasAbility(o, 'first strike') : false;
  });
  const anyDouble = state.objects.some((o) =>
    objectHasAbility(o, 'double strike'),
  );
  const anyCombatantFirstOrDouble = state.combat.attackers.some((atk) => {
    const ids = [atk.attackerId, ...declaredBlockers(atk)];
    return ids.some((id) => {
      const o = findObject(state, id);
      return (
        o &&
        (objectHasAbility(o, 'first strike') ||
          objectHasAbility(o, 'double strike'))
      );
    });
  });
  if (step === 'first_strike_damage' && anyCombatantFirstOrDouble) {
    if (anyDouble) {
      assignRefs.push('702.4b');
    }
    if (anyFirst || anyDouble) {
      assignRefs.push('702.7b');
    }
  } else if (step === 'combat_damage' && anyCombatantFirstOrDouble) {
    if (anyDouble) {
      assignRefs.push('702.4b');
    }
    assignRefs.push('702.7b');
  }

  const damagedObjectIds = new Set(
    damageEvents
      .map((e) => e.to)
      .filter((id) => next.objects.some((o) => o.objectId === id)),
  );
  const objectDamageAfter = [...damagedObjectIds].map((objectId) => {
    const obj = findObject(next, objectId)!;
    return { objectId, damageMarked: obj.damageMarked };
  });

  steps.push(
    makeStep(
      `Combat damage dealt (${step}): ${damageEvents.length} assignment(s)`,
      assignRefs,
      {
        type: 'damage_dealt',
        step,
        dealers: [...dealers],
        damageEvents,
        objectDamageAfter,
      },
    ),
  );

  next = syncCombatBlockers(next);
  return { state: next, steps, applied: true };
}
