import {
  GAME_STATE_SCHEMA_VERSION,
  type GameFormat,
  type GameObject,
  type GameObjectStatus,
  type GamePlayer,
  type GameState,
  type ManaPool,
  type PlayerZones,
  type QuestionGoalKind,
  type ZoneId,
} from './game-state.types';

export const ALL_ZONES: ZoneId[] = [
  'hand',
  'library',
  'battlefield',
  'graveyard',
  'exile',
  'stack',
  'command',
  'sideboard',
];

export function emptyManaPool(): ManaPool {
  return { W: 0, U: 0, B: 0, R: 0, G: 0, C: 0 };
}

export function emptyZones(): PlayerZones {
  return {
    hand: [],
    library: [],
    battlefield: [],
    graveyard: [],
    exile: [],
    stack: [],
    command: [],
    sideboard: [],
  };
}

export function defaultObjectStatus(): GameObjectStatus {
  return {
    tapped: false,
    flipped: false,
    faceDown: false,
    transformed: false,
    phasedOut: false,
    summoningSickness: false,
    regenerating: false,
  };
}

export function createPlayer(
  id: string,
  name: string,
  format: GameFormat,
): GamePlayer {
  const life = format === 'commander' ? 40 : 20;
  return {
    id,
    name,
    life,
    poison: 0,
    manaPool: emptyManaPool(),
    landsPlayed: 0,
    commanderDamage: [],
    counters: [],
    zones: emptyZones(),
  };
}

/** Empty but schema-complete snapshot with two players (AP / NAP). */
export function createEmptyGameState(input?: {
  format?: GameFormat;
  questionGoal?: { kind: QuestionGoalKind; summary: string };
  assumptions?: string[];
}): GameState {
  const format = input?.format ?? 'commander';
  const p0 = createPlayer('p0', 'Active Player', format);
  const p1 = createPlayer('p1', 'Opponent', format);
  // Do not invent "unmentioned zones are empty" / "no combat" as known facts.
  // Empty zone arrays are schema defaults, not confirmed emptiness.
  const assumptions = [
    ...(input?.assumptions ?? []),
    'Priority with the active player unless stated.',
  ];
  return {
    meta: {
      schemaVersion: GAME_STATE_SCHEMA_VERSION,
      format,
      questionGoal: input?.questionGoal ?? {
        kind: 'general',
        summary: 'Resolve the described situation.',
      },
      assumptions,
      unknownSlots: [],
    },
    turn: {
      turnNumber: 1,
      activePlayerId: p0.id,
      priorityPlayerId: p0.id,
      phase: 'precombat_main',
      step: 'precombat_main',
      dayNight: 'none',
      extraTurn: false,
      reverseTurnOrder: false,
    },
    players: [p0, p1],
    objects: [],
    stack: [],
    combat: null,
    pendingTriggers: [],
    continuousEffects: [],
  };
}

export function cloneGameState(state: GameState): GameState {
  return structuredClone(state);
}

/** Place object into the correct player zone list + objects[]. */
export function placeObject(
  state: GameState,
  object: GameObject,
): GameState {
  const next = cloneGameState(state);
  next.objects = [...next.objects.filter((o) => o.objectId !== object.objectId), object];
  for (const player of next.players) {
    for (const zone of ALL_ZONES) {
      player.zones[zone] = player.zones[zone].filter((id) => id !== object.objectId);
    }
  }
  const controller = next.players.find((p) => p.id === object.controllerId);
  if (controller && object.zone !== 'stack') {
    controller.zones[object.zone] = [
      ...controller.zones[object.zone],
      object.objectId,
    ];
  }
  return next;
}

export function findObject(
  state: GameState,
  objectId: string,
): GameObject | undefined {
  return state.objects.find((o) => o.objectId === objectId);
}
