import type { ComprehensiveRulesDocument, RuleEntry } from '../api/types';
import type { StoredRagChunk } from '../storage/contracts';
import { COMPREHENSIVE_RULES_CORPUS_ID } from '../storage/keys';

const MIN_DEPTH = 2;

/**
 * One chunk per numbered/lettered rule (depth >= 2).
 * Chapter title rows (depth 1) are skipped — little semantic content.
 */
export function chunkComprehensiveRules(
  document: ComprehensiveRulesDocument,
  modelId: string,
): StoredRagChunk[] {
  const corpusVersion = document.metadata.version;
  const corpusId = COMPREHENSIVE_RULES_CORPUS_ID;

  return document.rules
    .filter((rule) => rule.depth >= MIN_DEPTH)
    .map((rule) => toChunk(rule, corpusId, corpusVersion, modelId));
}

export function formatRuleEmbedText(rule: RuleEntry): string {
  const parts = [`${rule.rule_id}. ${rule.text}`];
  for (const example of rule.examples) {
    parts.push(`Example: ${example}`);
  }
  return parts.join('\n');
}

function toChunk(
  rule: RuleEntry,
  corpusId: string,
  corpusVersion: string,
  modelId: string,
): StoredRagChunk {
  return {
    id: rule.rule_id,
    corpusId,
    ruleRef: rule.rule_id,
    text: formatRuleEmbedText(rule),
    sectionId: rule.section_id,
    parentId: rule.parent_id,
    crossReferences: [...rule.cross_references],
    corpusVersion,
    modelId,
  };
}
