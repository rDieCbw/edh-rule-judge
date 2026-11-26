import type { LocalRagEnginePort, RagPassage } from '../../rag/contracts';
import { COMPREHENSIVE_RULES_CORPUS_ID } from '../../storage/keys';

export type SearchLocalRulesArgs = {
  query: string;
  rule_number?: string;
  section?: string;
};

export type SearchLocalRulesResult = {
  passages: RagPassage[];
  count: number;
};

/**
 * Local browser tool — never hits the FastAPI MCP server.
 */
export async function executeSearchLocalRules(
  rag: LocalRagEnginePort,
  args: SearchLocalRulesArgs,
): Promise<SearchLocalRulesResult> {
  const topK = 8;
  let passages = await rag.retrieve({
    corpusId: COMPREHENSIVE_RULES_CORPUS_ID,
    text: args.query,
    topK,
  });

  if (args.rule_number) {
    const needle = args.rule_number.toLowerCase();
    const exact = passages.filter(
      (p) => (p.ruleRef ?? p.id).toLowerCase() === needle,
    );
    if (exact.length > 0) {
      passages = exact;
    } else {
      passages = passages.filter((p) =>
        (p.ruleRef ?? p.id).toLowerCase().startsWith(needle),
      );
    }
  }

  if (args.section) {
    const section = args.section.toLowerCase();
    passages = passages.filter((p) => {
      const ref = (p.ruleRef ?? p.id).toLowerCase();
      return ref === section || ref.startsWith(`${section}.`);
    });
  }

  return { passages, count: passages.length };
}
