import type { GameObject, GameState } from './game-state.types';

/** Compact object snapshot for Flow Trace / resolve spans. */
export type FinalObjectSnapshot = {
  objectId: string;
  zone: GameObject['zone'];
  damageMarked: number;
};

/** Serialize finalState.objects for game_state_resolve detail (no secrets). */
export function compactFinalObjects(
  state: GameState,
): FinalObjectSnapshot[] {
  return state.objects.map((o) => ({
    objectId: o.objectId,
    zone: o.zone,
    damageMarked: o.damageMarked,
  }));
}
