export * from './contracts';
export * from './tokens';
export * from './rules-graph.types';
// ExpansionTrailEntry, DroppedRef, etc. via rules-graph.types
export { chunkComprehensiveRules, formatRuleEmbedText } from './rules-chunker';
export { hybridRetrieve, reciprocalRankFusion } from './hybrid-retrieve';
export {
  LexicalIndex,
  ruleRefMatchesBoost,
  tokenize,
} from './lexical-search';
export { cosineSimilarity, vectorTopK } from './vector-search';
export {
  mergeSystemWithPassages,
  passagesToSystemMessage,
} from './passages-prompt';
export { LocalRagEngineService } from './local-rag-engine.service';
export { RulesGraphService } from './rules-graph.service';
export {
  buildFallbackInterpretationPlan,
  buildHintTokenSet,
  buildInterpretationPlanFromTrail,
  buildPhasedInterpretationPlanFromTrail,
  collectRequiresCheckTargets,
  expandRulesClosure,
  formatClosurePassages,
  formatClosurePassagesWithRefs,
  MAX_INTERPRETATION_STEPS,
  partitionRuleTiers,
  scoreNodesForAuditorPrune,
  sortNodesByRelevance,
  suggestsRepeatedApplication,
  tokenOverlap,
  uniqueRefs,
  wouldFollowEdge,
} from './graph-expand';
export type {
  PhasedInterpretationPlan,
  PhasedPlanPhase,
  PhasedPlanStep,
} from './graph-expand';
export { resolveEntityBuckets } from './entity-resolution';
export {
  auditRuleCoverage,
  buildCatalogCoverage,
  deriveCoverageRegime,
  refCoveredInSet,
  structuralContrastKeepRefs,
} from './rules-auditor';
export type {
  AuditorCoverage,
  AuditorPassResult,
  AuditorReason,
  AuditorResult,
  AuditorScope,
  CatalogCoverage,
  CoverageCause,
  CoverageDerivation,
  CoverageRegime,
  DegradedReason,
  InsufficientReason,
  QuestionKind,
} from './rules-auditor';
export type { EntityDecomposition } from './entity-resolution';
