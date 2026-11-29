import type { GameState, UnknownSlot } from './game-state.types';

/** Unknown-slot ids that block deterministic resolution when present. */
export const DECISIVE_UNKNOWN_SLOT_IDS = new Set([
  'combat_roles',
  'combat_map',
  'creature_identities',
]);

export function isDecisiveUnknownSlot(slot: UnknownSlot): boolean {
  return DECISIVE_UNKNOWN_SLOT_IDS.has(slot.id);
}

/**
 * Structural authority: GameState unknownSlots decide whether the engine may run.
 * Classify/LLM assumptions cannot override this.
 */
export function canResolveGameState(state: GameState | null | undefined): {
  canResolve: boolean;
  decisiveSlots: UnknownSlot[];
} {
  if (!state) {
    return { canResolve: false, decisiveSlots: [] };
  }
  const decisiveSlots = state.meta.unknownSlots.filter(isDecisiveUnknownSlot);
  return {
    canResolve: decisiveSlots.length === 0,
    decisiveSlots,
  };
}

/**
 * Drop classify/LLM assumptions that contradict decisive unknown combat roles.
 */
export function scrubAssumptionsAgainstUnknownSlots(
  assumptions: string[],
  unknownSlots: UnknownSlot[],
): string[] {
  const hasCombatRoles = unknownSlots.some((s) => s.id === 'combat_roles');
  if (!hasCombatRoles) {
    return assumptions;
  }
  return assumptions.filter((a) => {
    const t = a.toLowerCase();
    if (
      t.includes('attacking and defending') ||
      t.includes('both attacking') ||
      t.includes('attacker and blocker') ||
      (t.includes('attacking') && t.includes('blocking'))
    ) {
      return false;
    }
    return true;
  });
}
