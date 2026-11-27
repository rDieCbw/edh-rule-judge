export type ComprehensiveRulesMetadata = {
  version: string;
  published_at: string;
  source_name: string;
  source_url: string;
  rule_count: number;
  section_count: number;
};

export type RulesSection = {
  section_id: string;
  title: string;
  parent_section_id: string | null;
  subsection_ids: string[];
};

export type RuleEntry = {
  rule_id: string;
  text: string;
  section_id: string;
  parent_id: string | null;
  children_ids: string[];
  examples: string[];
  cross_references: string[];
  depth: number;
};

export type ComprehensiveRulesDocument = {
  metadata: ComprehensiveRulesMetadata;
  sections: RulesSection[];
  rules: RuleEntry[];
};

export type {
  RulesGraphDocument,
  RulesGraphEdge,
  RulesGraphNode,
} from '../rag/rules-graph.types';
