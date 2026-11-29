/** Schema version for situational GameState snapshots. */
export const GAME_STATE_SCHEMA_VERSION = 1 as const;

export type GameFormat =
  | 'commander'
  | 'standard'
  | 'modern'
  | 'legacy'
  | 'vintage'
  | 'pioneer'
  | 'pauper'
  | 'other';

export type ZoneId =
  | 'hand'
  | 'library'
  | 'battlefield'
  | 'graveyard'
  | 'exile'
  | 'stack'
  | 'command'
  | 'sideboard';

export type TurnPhase =
  | 'beginning'
  | 'precombat_main'
  | 'combat'
  | 'postcombat_main'
  | 'ending';

export type TurnStep =
  | 'untap'
  | 'upkeep'
  | 'draw'
  | 'precombat_main'
  | 'begin_combat'
  | 'declare_attackers'
  | 'declare_blockers'
  | 'first_strike_damage'
  | 'combat_damage'
  | 'end_combat'
  | 'postcombat_main'
  | 'end'
  | 'cleanup';

export type QuestionGoalKind =
  | 'legality'
  | 'sba_outcome'
  | 'stack_order'
  | 'trigger_order'
  | 'combat_result'
  | 'continuous_effect'
  | 'general'
  | 'other';

export type ManaPool = {
  W: number;
  U: number;
  B: number;
  R: number;
  G: number;
  C: number;
};

export type CounterEntry = {
  type: string;
  count: number;
};

/** Oracle / Scryfall payload attached to an object (printed characteristics). */
export type CardOraclePayload = {
  scryfallId?: string;
  name: string;
  manaCost?: string;
  cmc?: number;
  typeLine?: string;
  oracleText?: string;
  keywords?: string[];
  power?: string;
  toughness?: string;
  loyalty?: string;
  colors?: string[];
  colorIdentity?: string[];
  cardTypes?: string[];
  subtypes?: string[];
  supertypes?: string[];
};

export type GameObjectStatus = {
  tapped: boolean;
  flipped: boolean;
  faceDown: boolean;
  transformed: boolean;
  phasedOut: boolean;
  summoningSickness: boolean;
  regenerating: boolean;
};

/** Canonical game object (card, permanent, token, emblem-as-object). */
export type GameObject = {
  objectId: string;
  zoneChangeCounter: number;
  zone: ZoneId;
  controllerId: string;
  ownerId: string;
  card: CardOraclePayload;
  status: GameObjectStatus;
  damageMarked: number;
  counters: CounterEntry[];
  /** Objects attached to this one (auras, equipment). */
  attachments: string[];
  /** Host object id when this is attached. */
  attachedTo?: string;
  choices?: {
    colors?: string[];
    types?: string[];
    names?: string[];
  };
  /** Derived after layers (optional; filled by resolver). */
  computed?: {
    power?: number;
    toughness?: number;
    types?: string[];
    keywords?: string[];
    controllerId?: string;
  };
};

export type PlayerZones = Record<ZoneId, string[]>;

export type CommanderDamageEntry = {
  fromCommanderObjectId: string;
  amount: number;
};

export type GamePlayer = {
  id: string;
  name: string;
  life: number;
  poison: number;
  manaPool: ManaPool;
  landsPlayed: number;
  commanderDamage: CommanderDamageEntry[];
  counters: CounterEntry[];
  zones: PlayerZones;
};

export type StackObjectKind = 'spell' | 'ability';

export type StackObject = {
  id: string;
  kind: StackObjectKind;
  sourceObjectId: string;
  controllerId: string;
  targets: string[];
  modes?: string[];
  /** Typed effect for the situational resolver subset. */
  effect?: SituationalEffect;
  summary?: string;
};

export type SituationalEffect =
  | { type: 'damage'; amount: number; targetIds: string[] }
  | { type: 'destroy'; targetIds: string[] }
  | { type: 'tap'; targetIds: string[] }
  | { type: 'untap'; targetIds: string[] }
  | { type: 'add_counters'; targetIds: string[]; counter: CounterEntry }
  | { type: 'remove_counters'; targetIds: string[]; counter: CounterEntry }
  | { type: 'grant_keyword'; targetIds: string[]; keyword: string }
  | {
      type: 'becomes_basic_land_type';
      /** Empty = all nonbasic lands controlled by anyone. */
      targetIds: string[];
      landType: string;
    }
  | { type: 'unsupported'; summary: string };

export type CombatDefender =
  | { kind: 'player'; id: string }
  | { kind: 'planeswalker'; id: string }
  | { kind: 'battle'; id: string };

/**
 * Combat attacker row. `wasBlocked` persists after blockers leave (CR 509.1h).
 * `blockers` is a legacy alias of `declaredBlockerIds` (kept for older fixtures).
 */
export type CombatAttacker = {
  attackerId: string;
  /** @deprecated Prefer `defender`; still used as player id fallback. */
  defenderId: string;
  defender?: CombatDefender;
  /** True once the attacker became blocked this combat. */
  wasBlocked: boolean;
  declaredBlockerIds: string[];
  currentBlockerIds: string[];
  /** Legacy alias — same as declaredBlockerIds when present. */
  blockers: string[];
  damageAssignmentOrder?: string[];
};

export type CombatState = {
  attackers: CombatAttacker[];
};

/** Typed game-event labels recorded on zone/SBA mutations (no separate event bus). */
export type ResolutionMutationEvent =
  | 'OBJECT_DESTROYED'
  | 'ZONE_CHANGED';

/** Typed mutation payloads for resolution trail (engine path). */
export type ResolutionMutation =
  | {
      type: 'damage_dealt';
      step?: string;
      dealers: string[];
      damageEvents: Array<{ from: string; to: string; amount: number }>;
      /** Post-deal damageMarked for objects that received damage this TBA. */
      objectDamageAfter?: Array<{ objectId: string; damageMarked: number }>;
    }
  | {
      type: 'sba_applied';
      objectId?: string;
      playerId?: string;
      damageMarked?: number;
      from?: string;
      to?: string;
      event?: ResolutionMutationEvent;
    }
  | {
      type: 'zone_change';
      objectId: string;
      from: string;
      to: string;
      event?: ResolutionMutationEvent;
      damageMarked?: number;
      sbaRule?: string;
    }
  | { type: 'step_advance'; from: string; to: string }
  | {
      type: 'priority_window';
      window: 'post_combat_damage';
      playersPassed: true;
    }
  | { type: 'note'; detail: Record<string, unknown> };

export type PendingTrigger = {
  id: string;
  sourceObjectId: string;
  controllerId: string;
  summary: string;
  effect?: SituationalEffect;
};

export type ContinuousEffectRegistration = {
  id: string;
  sourceObjectId: string;
  layerHint?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  duration: 'permanent' | 'until_end_of_turn' | 'while_on_battlefield' | 'other';
  timestamp: number;
  effect: SituationalEffect;
};

export type UnknownSlot = {
  /** Stable slot id consumed by ambiguity (e.g. damage_marked). */
  id: string;
  /** Human-readable question seed (English). */
  question: string;
  /** Why this slot can bifurcate the verdict. */
  reason: string;
};

export type GameStateMeta = {
  schemaVersion: typeof GAME_STATE_SCHEMA_VERSION;
  format: GameFormat;
  questionGoal: {
    kind: QuestionGoalKind;
    summary: string;
  };
  /** Safe declared defaults (not clarify). */
  assumptions: string[];
  /** Decision-bifurcating gaps → ambiguity consumer. */
  unknownSlots: UnknownSlot[];
};

export type TurnState = {
  turnNumber: number;
  activePlayerId: string;
  priorityPlayerId: string;
  phase: TurnPhase;
  step: TurnStep;
  monarchId?: string;
  initiativeId?: string;
  dayNight?: 'day' | 'night' | 'none';
  extraTurn: boolean;
  reverseTurnOrder: boolean;
};

export type GameState = {
  meta: GameStateMeta;
  turn: TurnState;
  players: GamePlayer[];
  objects: GameObject[];
  stack: StackObject[];
  combat: CombatState | null;
  pendingTriggers: PendingTrigger[];
  continuousEffects: ContinuousEffectRegistration[];
};

export type ResolutionStep = {
  id: string;
  kind:
    | 'tba'
    | 'sba'
    | 'stack_resolve'
    | 'effect'
    | 'trigger'
    | 'priority'
    | 'step_advance'
    | 'note'
    | 'stop';
  summary: string;
  ruleRefs: string[];
  /** Prefer ResolutionMutation; Record kept for transitional stack/effect steps. */
  mutation?: ResolutionMutation | Record<string, unknown>;
};

/** Resolver exit codes — never collapse unsupported into insufficient. */
export type ResolveOutcome =
  | 'answered'
  | 'insufficient_state'
  | 'unsupported_effect'
  | 'no_resolution';

export type ResolutionTrail = {
  outcome: ResolveOutcome;
  steps: ResolutionStep[];
  finalState: GameState;
  answerSummary?: string;
  /** All rule refs emitted on steps (citation SoT for narration). */
  citedRuleRefs: string[];
  unsupportedReason?: string;
};
