export type { GameEvent } from './events/game-events';
export {
  applyCombatDamageTba,
  eligibleCombatDamageDealers,
  objectAbilityNames,
  objectHasAbility,
  powerOf,
  syncCombatBlockers,
} from './combat/combat-damage';
export { applyStateBasedActions, stabilizeGame } from './sba/stabilize';
export {
  validateResolutionTrail,
  type TrailValidation,
} from './trail-validate';
export {
  buildNarrativeFromTrail,
  allDamageEventsFromBundle,
  destroyedObjectIdsInOrder,
  renderChronology,
  validateExplanationAgainstTrail,
  composeAnswerFromChronologyAndGloss,
  finalizeAuthoritativeCitations,
  buildProcessingResult,
  citationWarningFromFinalList,
  type ChronologyLanguage,
  type ValidateExplanationInput,
  type ComposeAnswerInput,
  type ComposeAnswerResult,
  type BuildProcessingResultInput,
  type NarrativeFact,
  type NarrativeFactType,
  type NarrativeStep,
  type NarrativeBundle,
  type NarrativeEventType,
  type IntegrityViolation,
  type IntegrityViolationCode,
  type IntegrityValidation,
  type ProcessingResult,
  type FinalAnswerSource,
  type BuildNarrativeInput,
} from './answer-integrity';
