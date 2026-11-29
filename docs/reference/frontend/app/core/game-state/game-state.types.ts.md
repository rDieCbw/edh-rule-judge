# `frontend/src/app/core/game-state/game-state.types.ts`

Generated API reference. Symbols: **30**.

## Reverse call index (same-file)

*(no intra-file calls recorded)*

## Symbols

### `GameFormat`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/game-state/game-state.types.ts:4`
- **Export:** yes
- **Visibility:** public
- **Returns:** `| 'commander'
  | 'standard'
  | 'modern'
  | 'legacy'
  | 'vintage'
  | 'pioneer'
  | 'pauper'
  | 'other'`
- **Called by:** see module reverse index / flow diagrams

### `ZoneId`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/game-state/game-state.types.ts:14`
- **Export:** yes
- **Visibility:** public
- **Returns:** `| 'hand'
  | 'library'
  | 'battlefield'
  | 'graveyard'
  | 'exile'
  | 'stack'
  | 'command'
  | 'sideboard'`
- **Called by:** see module reverse index / flow diagrams

### `TurnPhase`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/game-state/game-state.types.ts:24`
- **Export:** yes
- **Visibility:** public
- **Returns:** `| 'beginning'
  | 'precombat_main'
  | 'combat'
  | 'postcombat_main'
  | 'ending'`
- **Called by:** see module reverse index / flow diagrams

### `TurnStep`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/game-state/game-state.types.ts:31`
- **Export:** yes
- **Visibility:** public
- **Returns:** `| 'untap'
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
  | 'cleanup'`
- **Called by:** see module reverse index / flow diagrams

### `QuestionGoalKind`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/game-state/game-state.types.ts:46`
- **Export:** yes
- **Visibility:** public
- **Returns:** `| 'legality'
  | 'sba_outcome'
  | 'stack_order'
  | 'trigger_order'
  | 'combat_result'
  | 'continuous_effect'
  | 'general'
  | 'other'`
- **Called by:** see module reverse index / flow diagrams

### `ManaPool`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/game-state/game-state.types.ts:56`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  W: number;
  U: number;
  B: number;
  R: number;
  G: number;
  C: number;
}`
- **Called by:** see module reverse index / flow diagrams

### `CounterEntry`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/game-state/game-state.types.ts:65`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  type: string;
  count: number;
}`
- **Called by:** see module reverse index / flow diagrams

### `CardOraclePayload`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/game-state/game-state.types.ts:71`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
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
}`
- **Called by:** see module reverse index / flow diagrams

### `GameObjectStatus`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/game-state/game-state.types.ts:89`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  tapped: boolean;
  flipped: boolean;
  faceDown: boolean;
  transformed: boolean;
  phasedOut: boolean;
  summoningSickness: boolean;
  regenerating: boolean;
}`
- **Called by:** see module reverse index / flow diagrams

### `GameObject`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/game-state/game-state.types.ts:100`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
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
}`
- **Called by:** see module reverse index / flow diagrams

### `PlayerZones`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/game-state/game-state.types.ts:129`
- **Export:** yes
- **Visibility:** public
- **Returns:** `Record<ZoneId, string[]>`
- **Called by:** see module reverse index / flow diagrams

### `CommanderDamageEntry`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/game-state/game-state.types.ts:131`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  fromCommanderObjectId: string;
  amount: number;
}`
- **Called by:** see module reverse index / flow diagrams

### `GamePlayer`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/game-state/game-state.types.ts:136`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  id: string;
  name: string;
  life: number;
  poison: number;
  manaPool: ManaPool;
  landsPlayed: number;
  commanderDamage: CommanderDamageEntry[];
  counters: CounterEntry[];
  zones: PlayerZones;
}`
- **Called by:** see module reverse index / flow diagrams

### `StackObjectKind`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/game-state/game-state.types.ts:148`
- **Export:** yes
- **Visibility:** public
- **Returns:** `'spell' | 'ability'`
- **Called by:** see module reverse index / flow diagrams

### `StackObject`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/game-state/game-state.types.ts:150`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  id: string;
  kind: StackObjectKind;
  sourceObjectId: string;
  controllerId: string;
  targets: string[];
  modes?: string[];
  /** Typed effect for the situational resolver subset. */
  effect?: SituationalEffect;
  summary?: string;
}`
- **Called by:** see module reverse index / flow diagrams

### `SituationalEffect`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/game-state/game-state.types.ts:162`
- **Export:** yes
- **Visibility:** public
- **Returns:** `| { type: 'damage'; amount: number; targetIds: string[] }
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
  | { type: 'unsupported'; summary: string }`
- **Called by:** see module reverse index / flow diagrams

### `CombatDefender`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/game-state/game-state.types.ts:178`
- **Export:** yes
- **Visibility:** public
- **Returns:** `| { kind: 'player'; id: string }
  | { kind: 'planeswalker'; id: string }
  | { kind: 'battle'; id: string }`
- **Called by:** see module reverse index / flow diagrams

### `CombatAttacker`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/game-state/game-state.types.ts:187`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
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
}`
- **Called by:** see module reverse index / flow diagrams

### `CombatState`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/game-state/game-state.types.ts:201`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  attackers: CombatAttacker[];
}`
- **Called by:** see module reverse index / flow diagrams

### `ResolutionMutationEvent`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/game-state/game-state.types.ts:206`
- **Export:** yes
- **Visibility:** public
- **Returns:** `| 'OBJECT_DESTROYED'
  | 'ZONE_CHANGED'`
- **Called by:** see module reverse index / flow diagrams

### `ResolutionMutation`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/game-state/game-state.types.ts:211`
- **Export:** yes
- **Visibility:** public
- **Returns:** `| {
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
  | { type: 'note'; detail: Record<string, unknown> }`
- **Called by:** see module reverse index / flow diagrams

### `PendingTrigger`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/game-state/game-state.types.ts:246`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  id: string;
  sourceObjectId: string;
  controllerId: string;
  summary: string;
  effect?: SituationalEffect;
}`
- **Called by:** see module reverse index / flow diagrams

### `ContinuousEffectRegistration`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/game-state/game-state.types.ts:254`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  id: string;
  sourceObjectId: string;
  layerHint?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  duration: 'permanent' | 'until_end_of_turn' | 'while_on_battlefield' | 'other';
  timestamp: number;
  effect: SituationalEffect;
}`
- **Called by:** see module reverse index / flow diagrams

### `UnknownSlot`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/game-state/game-state.types.ts:263`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  /** Stable slot id consumed by ambiguity (e.g. damage_marked). */
  id: string;
  /** Human-readable question seed (English). */
  question: string;
  /** Why this slot can bifurcate the verdict. */
  reason: string;
}`
- **Called by:** see module reverse index / flow diagrams

### `GameStateMeta`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/game-state/game-state.types.ts:272`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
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
}`
- **Called by:** see module reverse index / flow diagrams

### `TurnState`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/game-state/game-state.types.ts:285`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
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
}`
- **Called by:** see module reverse index / flow diagrams

### `GameState`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/game-state/game-state.types.ts:298`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  meta: GameStateMeta;
  turn: TurnState;
  players: GamePlayer[];
  objects: GameObject[];
  stack: StackObject[];
  combat: CombatState | null;
  pendingTriggers: PendingTrigger[];
  continuousEffects: ContinuousEffectRegistration[];
}`
- **Called by:** see module reverse index / flow diagrams

### `ResolutionStep`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/game-state/game-state.types.ts:309`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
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
}`
- **Called by:** see module reverse index / flow diagrams

### `ResolveOutcome`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/game-state/game-state.types.ts:328`
- **Export:** yes
- **Visibility:** public
- **Returns:** `| 'answered'
  | 'insufficient_state'
  | 'unsupported_effect'
  | 'no_resolution'`
- **Called by:** see module reverse index / flow diagrams

### `ResolutionTrail`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/game-state/game-state.types.ts:334`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  outcome: ResolveOutcome;
  steps: ResolutionStep[];
  finalState: GameState;
  answerSummary?: string;
  /** All rule refs emitted on steps (citation SoT for narration). */
  citedRuleRefs: string[];
  unsupportedReason?: string;
}`
- **Called by:** see module reverse index / flow diagrams
