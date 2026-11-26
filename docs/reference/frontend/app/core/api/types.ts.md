# `frontend/src/app/core/api/types.ts`

Generated API reference. Symbols: **4**.

## Reverse call index (same-file)

*(no intra-file calls recorded)*

## Symbols

### `ComprehensiveRulesMetadata`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/api/types.ts:1`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  version: string;
  published_at: string;
  source_name: string;
  source_url: string;
  rule_count: number;
  section_count: number;
}`
- **Called by:** see module reverse index / flow diagrams

### `RulesSection`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/api/types.ts:10`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  section_id: string;
  title: string;
  parent_section_id: string | null;
  subsection_ids: string[];
}`
- **Called by:** see module reverse index / flow diagrams

### `RuleEntry`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/api/types.ts:17`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  rule_id: string;
  text: string;
  section_id: string;
  parent_id: string | null;
  children_ids: string[];
  examples: string[];
  cross_references: string[];
  depth: number;
}`
- **Called by:** see module reverse index / flow diagrams

### `ComprehensiveRulesDocument`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/api/types.ts:28`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  metadata: ComprehensiveRulesMetadata;
  sections: RulesSection[];
  rules: RuleEntry[];
}`
- **Called by:** see module reverse index / flow diagrams
