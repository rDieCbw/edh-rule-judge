/**
 * Hypothesis Overlay — conditional simulations that never mutate canonical GameState.
 * Decisive hypotheses (e.g. combat roles for “enfrentando”) run on a cloned copy only.
 */

import {
  cloneGameState,
  placeObject,
} from '../game-state/game-state.defaults';
import type {
  CombatAttacker,
  GameState,
  UnknownSlot,
} from '../game-state/game-state.types';

export type HypothesisImpact = 'decisive' | 'non_decisive';

export type Hypothesis = {
  id: string;
  field: string;
  value: unknown;
  impact: HypothesisImpact;
  reason: string;
  status: 'hypothesis';
};

export type HypothesisOverlay = {
  hypotheses: Hypothesis[];
};

export function emptyHypothesisOverlay(): HypothesisOverlay {
  return { hypotheses: [] };
}

export function addHypothesis(
  overlay: HypothesisOverlay,
  hypothesis: Hypothesis,
): HypothesisOverlay {
  const rest = overlay.hypotheses.filter((h) => h.id !== hypothesis.id);
  return { hypotheses: [...rest, hypothesis] };
}

export function decisiveHypotheses(overlay: HypothesisOverlay): Hypothesis[] {
  return overlay.hypotheses.filter((h) => h.impact === 'decisive');
}

function makeCombatAttacker(
  attackerId: string,
  defenderPlayerId: string,
  blockerIds: string[],
): CombatAttacker {
  const blocked = blockerIds.length > 0;
  return {
    attackerId,
    defenderId: defenderPlayerId,
    defender: { kind: 'player', id: defenderPlayerId },
    wasBlocked: blocked,
    declaredBlockerIds: [...blockerIds],
    currentBlockerIds: [...blockerIds],
    blockers: [...blockerIds],
  };
}

/**
 * Plausible combat-roles hypothesis when the board has ≥2 creatures and
 * combat_roles is unknown (e.g. Portuguese “enfrentando”).
 * Does not mutate the input state.
 */
export function proposeCombatRolesHypothesis(
  state: GameState,
): HypothesisOverlay | null {
  const hasCombatRoles = state.meta.unknownSlots.some(
    (s) => s.id === 'combat_roles',
  );
  if (!hasCombatRoles) {
    return null;
  }
  if (state.meta.questionGoal.kind !== 'combat_result') {
    return null;
  }
  const creatures = state.objects.filter(
    (o) =>
      o.zone === 'battlefield' &&
      (o.card.typeLine ?? '').toLowerCase().includes('creature'),
  );
  if (creatures.length < 2) {
    return null;
  }
  const attacker = creatures[0];
  const blocker = creatures[1];
  return {
    hypotheses: [
      {
        id: 'combat.roles.hypothesis',
        field: 'combat.attackers',
        value: {
          attackerId: attacker.objectId,
          blockerIds: [blocker.objectId],
        },
        impact: 'decisive',
        reason:
          'Hypothesis: first mentioned creature attacks; second blocks (roles not stated).',
        status: 'hypothesis',
      },
    ],
  };
}

/**
 * Apply overlay onto a deep copy of `state`. Never mutates the canonical GameState.
 * Combat-role hypotheses clear decisive unknownSlots on the copy and install a combat map.
 */
export function applyOverlay(
  state: GameState,
  overlay: HypothesisOverlay,
): GameState {
  let next = cloneGameState(state);
  const assumptionLines: string[] = [];

  for (const h of overlay.hypotheses) {
    if (h.field === 'combat.attackers' && h.impact === 'decisive') {
      const value = h.value as {
        attackerId?: string;
        blockerIds?: string[];
      };
      const attackerId = value.attackerId;
      const blockerIds = value.blockerIds ?? [];
      if (!attackerId) {
        continue;
      }
      const attacker = next.objects.find((o) => o.objectId === attackerId);
      const blocker =
        blockerIds.length > 0
          ? next.objects.find((o) => o.objectId === blockerIds[0])
          : undefined;
      if (!attacker) {
        continue;
      }
      next = placeObject(next, {
        ...attacker,
        controllerId: 'p0',
        ownerId: 'p0',
        status: { ...attacker.status, tapped: true },
      });
      if (blocker) {
        next = placeObject(next, {
          ...blocker,
          controllerId: 'p1',
          ownerId: 'p1',
          status: { ...blocker.status, tapped: false },
        });
      }
      next.combat = {
        attackers: [
          makeCombatAttacker(attackerId, 'p1', blocker ? blockerIds : []),
        ],
      };
      next.meta.unknownSlots = next.meta.unknownSlots.filter(
        (s: UnknownSlot) =>
          s.id !== 'combat_roles' && s.id !== 'combat_map',
      );
      assumptionLines.push(h.reason);
    }
  }

  if (assumptionLines.length > 0) {
    next.meta.assumptions = [
      ...next.meta.assumptions,
      ...assumptionLines.map((r) => `[hypothesis] ${r}`),
    ];
  }
  return next;
}

/** Human-readable assumption lines for prompts / Conditional missingInfo. */
export function overlayAssumptionLines(overlay: HypothesisOverlay): string[] {
  return overlay.hypotheses.map((h) => h.reason);
}
