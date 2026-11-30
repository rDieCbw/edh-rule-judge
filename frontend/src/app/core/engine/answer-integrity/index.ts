export {
  buildNarrativeFromTrail,
  allDamageEventsFromBundle,
  destroyedObjectIdsInOrder,
} from './narrative-builder';
export { renderChronology, type ChronologyLanguage } from './chronology-render';
export {
  validateExplanationAgainstTrail,
  type ValidateExplanationInput,
} from './event-integrity';
export {
  composeAnswerFromChronologyAndGloss,
  finalizeAuthoritativeCitations,
  buildProcessingResult,
  citationWarningFromFinalList,
  missingInfoNoteForCitationWarning,
  filterUnsatisfiedRequiredRefs,
  citationSatisfiesRequired,
  isChapterHeaderRef,
  type ComposeAnswerInput,
  type ComposeAnswerResult,
  type BuildProcessingResultInput,
} from './compose-answer';
export type {
  NarrativeFact,
  NarrativeFactType,
  NarrativeStep,
  NarrativeBundle,
  NarrativeEventType,
  IntegrityViolation,
  IntegrityViolationCode,
  IntegrityValidation,
  ProcessingResult,
  FinalAnswerSource,
  BuildNarrativeInput,
} from './types';
