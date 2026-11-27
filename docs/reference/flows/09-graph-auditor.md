# Flow 09 — Graph expand + auditor

```mermaid
flowchart TD
  rag[rag_retrieve seeds]
  expand[graph_expand_relevance_tiers]
  aud[auditor]
  gap{coverage}
  plan[interpretation_plan_flexible]
  prompt[system_prompt_slim]
  gen[llm_decision_reasoning]
  cite[citation_tier_validator]
  rag --> expand --> aud --> gap
  gap -->|"gaps round less than 2"| expand
  gap -->|"complete or undecidable"| plan --> prompt --> gen --> cite
  gen -->|"finishReason length"| fail[error_prompt_generation_budget]
```

## Anti-hardcode principle

No CR rule ids, domain keywords, or numeric families are hard-coded in FE policy. Allowed: structural `rule_id` shape, turn seeds / `englishCanonicals`, edge types, expansion depth/tiers.

## Expansion policy

| Edge / node | Behavior |
|---|---|
| `PART_OF` from keyword | Expand children |
| `PART_OF` from section (`^\d{3}$`) | **Do not** fan-out |
| `REFERENCES` from seed or PART_OF(seed) | Expand (core tier) |
| `REFERENCES`→`REFERENCES` | Only with query-hint overlap on target text |
| `REFERENCES` `granularity=section` | No auto-expand; optional hinted children |

Post-BFS: soft `maxRelevantRules` (~10) by tier score. Trace: `relevancePruned`, `droppedRefs`.

## Prompt injection

- Closure bodies capped (`PROMPT_CLOSURE_MAX_TOKENS=600`), ordered seeds → part_of → refs
- `system_prompt.detail.injectedRuleRefs` lists what was actually injected
- Interpretation plan: as many short steps as needed; refs ⊆ fecho; Answer steps must cite `ruleRef`s

## Citations

`validateCitationsByTier`: keep core cites; drop peripheral without hint; `citationWarning=no_core_citations` + one citations-only retry if needed.

## Generation budget

If `finishReason=length`: **no continuation**. Emit `prompt_generation_budget` error with `systemChars` / `injectedRuleCount`.

## Budgets + auditor

- Expand: `maxRules=40`, `maxDepth=3`, `maxTokens=8000`, `maxRelevantRules=10`; auditor `maxRounds=2`
- `budgetHit` / relevance prune → `outcome=budget_pruned`, `ok=true` — not undecidable
- `regime=global` only for `complexity_class` or irrecoverable gaps

Sources: `graph-expand.ts`, `rules-auditor.ts`, `citation-validate.ts`, `agent-orchestrator.service.ts`, `answer-postprocess.ts`.
