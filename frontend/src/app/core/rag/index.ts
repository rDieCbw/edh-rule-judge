export * from './contracts';
export * from './tokens';
export * from './rules-graph.types';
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
  expandRulesClosure,
  formatClosurePassages,
  formatClosurePassagesWithRefs,
  partitionRuleTiers,
  sortNodesByRelevance,
  tokenOverlap,
  uniqueRefs,
} from './graph-expand';
export { resolveEntityBuckets } from './entity-resolution';
export { auditRuleCoverage } from './rules-auditor';
export type {
  AuditorCoverage,
  AuditorReason,
  AuditorResult,
} from './rules-auditor';
export type { EntityDecomposition } from './entity-resolution';
