export {
  ALL_ZONES,
  cloneGameState,
  createEmptyGameState,
  createPlayer,
  defaultObjectStatus,
  emptyManaPool,
  emptyZones,
  findObject,
  placeObject,
} from './game-state.defaults';
export {
  gameStateJsonSchema,
  validateGameState,
  type GameStateValidation,
} from './game-state.schema';
export {
  GAME_STATE_SCHEMA_VERSION,
  type CardOraclePayload,
  type CombatState,
  type ContinuousEffectRegistration,
  type GameFormat,
  type GameObject,
  type GamePlayer,
  type GameState,
  type GameStateMeta,
  type PendingTrigger,
  type QuestionGoalKind,
  type ResolutionStep,
  type ResolutionTrail,
  type ResolveOutcome,
  type SituationalEffect,
  type StackObject,
  type TurnStep,
  type UnknownSlot,
  type ZoneId,
} from './game-state.types';
export {
  mergeGameStateIntoAmbiguity,
  unknownSlotsFromIds,
} from './merge-ambiguity';
export {
  eligibleCombatDamageDealers,
  objectAbilityNames,
  objectHasAbility,
  applyCombatDamageTba,
  syncCombatBlockers,
  powerOf,
} from './resolver/combat-damage';
export {
  applyEffect,
  applyStateBasedActions,
  preScanUnsupported,
  resolveSituational,
  runSbaLoop,
} from './resolver/resolve-situational';
export type {
  CombatAttacker,
  CombatDefender,
  ResolutionMutation,
  ResolutionMutationEvent,
} from './game-state.types';
export {
  buildGameStateDeterministic,
  enrichStateWithCards,
  gameStateContractKeys,
  oracleFromScryfall,
  parseGameStateBuildResult,
  classifyDecisiveGaps,
  type GameStateBuildResult,
  type ScryfallCardLike,
} from './state-build';
export {
  buildGameStateFromBoardExtract,
  extractAnonymousCreatures,
  type BoardExtractInput,
} from './board-extract';
export {
  canResolveGameState,
  DECISIVE_UNKNOWN_SLOT_IDS,
  isDecisiveUnknownSlot,
  scrubAssumptionsAgainstUnknownSlots,
} from './can-resolve';
export { combatDamageTwoStepsFixture } from './fixtures/combat-damage-two-steps';
export {
  compactFinalObjects,
  type FinalObjectSnapshot,
} from './final-objects';
