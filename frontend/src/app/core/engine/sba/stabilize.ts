/**
 * Native SBA loop (CR 704.3) — engine responsibility, not requires_check.
 */
import type { GameState, ResolutionStep } from '../../game-state/game-state.types';
import {
  applyStateBasedActions,
  runSbaLoop,
} from '../../game-state/resolver/resolve-situational';
import { syncCombatBlockers } from '../../game-state/resolver/combat-damage';

export { applyStateBasedActions, runSbaLoop };

/**
 * Repeat SBAs until quiescence; cite 704.3 on the stabilizing pass.
 * Syncs combat.currentBlockerIds after zone changes (509.1h).
 */
export function stabilizeGame(state: GameState): {
  state: GameState;
  steps: ResolutionStep[];
} {
  const { state: after, steps } = runSbaLoop(state);
  const synced = syncCombatBlockers(after);
  if (steps.length === 0) {
    return { state: synced, steps: [] };
  }
  const withCheck: ResolutionStep[] = [
    {
      id: crypto.randomUUID(),
      kind: 'note',
      summary: 'Check state-based actions until none apply (704.3)',
      ruleRefs: ['704.3'],
    },
    ...steps,
  ];
  return { state: synced, steps: withCheck };
}
