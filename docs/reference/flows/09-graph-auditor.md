# Flow 09 — Graph expand + auditor

```mermaid
flowchart TD
  rag[rag_retrieve seeds]
  expand[graph_expand_mechanical_caps]
  aud[auditor_semantic_prune_REQUIRES_CHECK]
  gap{coverage}
  plan[interpretation_plan_from_trail]
  amb[ambiguity_vs_plan llm_vs_plan]
  prompt[system_prompt_single_closure]
  decide{auditor_complete}
  answer[llm_generate_answer_stream_md]
  cite[citation_tier_postprocess]
  rag --> expand --> aud --> gap
  gap -->|"gaps round less than 2"| expand
  gap -->|"complete or undecidable"| plan --> amb --> prompt --> decide
  decide -->|yes| answer --> cite
  decide -->|"gaps still"| toolsOrAnswer[llm_decision_or_answer]
  cite -->|ok| done[Confirmed allowed]
  answer -->|"finishReason length"| fail[error_prompt_generation_budget]
```

## Anti-hardcode principle

No CR rule ids, domain keywords, or numeric families are hard-coded in FE **policy**. Allowed: structural `rule_id` shape, turn seeds / `englishCanonicals`, edge types, expansion depth/caps, inject order by **edge role**.

**Dynamic domain (HARD RULE):** do not use FE maps `domain → requiredRulePrefixes` or `if (isCombat)`. Requirements come from the user message (extract/plan) and from graph `REQUIRES_CHECK` edges. See `.cursor/rules/dynamic-domain.mdc`.

Procedural deps (combat → SBAs, layers `613`, replacement `614`, Commander `903`) live in the graph catalog `requires_check.json`, not in orchestrator branches.

## Responsibilities

| Stage | Owner | Behavior |
|---|---|---|
| Expansion | `graph_expand` | Follow edges (`PART_OF`, `REQUIRES_CHECK`, `REFERENCES`, …). **Mechanical caps only** (`maxRules` / `maxDepth` / tokens). Emit `droppedRefs` with reason `budget` \| `depth`. No relevance prune. |
| Prune + coverage | `auditor` | Receives candidates + `droppedRefs` + turn hints + graph. Semantic prune (soft max relevant). Require `REQUIRES_CHECK` targets; resurrect or `gaps`. Re-expand ≤2. Never `complete` solely because seeds survived a blind prune. |

## Auditor gaps (literal only)

`gaps` are **only**:

1. Glossary **seed** absent and not covered by a child present in the candidate/final set.
2. **REQUIRES_CHECK** target absent (real graph edge whose `from` is in the candidate closure).
3. **REFERENCES** with `granularity: rule`, target exists as a node, and expand policy **would follow** the edge (`wouldFollowEdge` / same rules as expand).

**Never** gap: `ref_needs_hint` / section skips, phantom ids not in `graph.nodes`, seeds already covered by a present child.

## Expansion policy

| Edge / node | Behavior |
|---|---|
| `PART_OF` from keyword / seed lineage | Expand children (`reach: part_of`) |
| `PART_OF` from section (`^\d{3}$`) | **Do not** fan-out |
| `PART_OF` from `requires_check` reach | **Do not** fan-out (`requires_check_part_of_blocked`) — prevents 704.5 lettered siblings flooding pins |
| `REQUIRES_CHECK` | **Always** follow (core / `requires_check` reach) |
| `REFERENCES` from seed or PART_OF(seed) | Expand (core tier) |
| `REFERENCES`→`REFERENCES` | Only with query-hint overlap on target text |
| `REFERENCES` `granularity=section` | No auto-expand; optional hinted children |

## Prompt injection

- Prefer **graph closure** as the single CR text source; RAG passages whose `ruleRef` is already in the closure are not duplicated.
- Closure bodies capped (`PROMPT_CLOSURE_MAX_TOKENS=600`), ordered by **role**: pins/`REQUIRES_CHECK` → seeds → `PART_OF` → `REFERENCES` (`ref_from_seed`) → peripheral.
- **Contract:** every `requiredCheck` in the final set is **pinned** (`pinRefs`) and enters the prompt **before** any truncation; if `maxTokens` overflows, cut peripheral from the end only. Only true check targets are pinned — not PART_OF siblings of a check header.
- `system_prompt.detail.injectedRuleRefs` = effective closure injected
- Interpretation plan (**graph SoT**, not LLM flat dump): `buildPhasedInterpretationPlanFromTrail` builds **phases** from trail anchors (`REQUIRES_CHECK` owners): apply + `Consult` REFERENCES → checkpoint → optional **re-apply (remaining)** when seed/anchor node text suggests repeated application (`twice` / `two … steps` / `remaining`) → checkpoint again. PART_OF only fills leftover budget. Soft cap `MAX_INTERPRETATION_STEPS=10`. Shape: `{ phases[{ id, label, steps, note? }], steps }` (flat steps for ambiguity/trace). Refs ⊆ final auditor set.
- Auditor `mustKeep` includes glossary seeds, required check **targets**, and **sources** of applicable `REQUIRES_CHECK` edges (e.g. keep `510.4`)

## Ambiguity vs plan

After interpretation plan: LLM JSON `{ missingSlots, questions, assumptions, needsClarify }` comparing the user message to plan steps / edges. Span `ambiguity` uses `source: 'llm_vs_plan'` (not classify pass-through). `ambiguityFromClassify` only if that LLM fails. Entity-extract `needsClarify` still short-circuits before research. Vague phrasing that does not choose a binary mechanical slot referenced by the plan → `needsClarify=true` + both alternatives in `missingSlots`. Deterministic post-filter rejects assumptions that claim attacking **and** blocking/defending for the same parties (`rejectImpossibleCombatRoleAssumptions`). After merge with GameState, `reconcileAssumptionsWithGroundedKeywords` rewrites ability names in assumptions to match this turn’s glossary `englishCanonicals`, using the Scryfall `keyword-abilities` catalog from `get_catalog` as the scan lexicon (ensured when canonicals exist and the catalog was not already fetched). Span `detail.assumptionReconcile` records replacements; `Known assumptions` in the system prompt uses the reconciled list.

## Graph artifact fidelity

Builder ([`rules_graph.py`](../../../backend/app/services/comprehensive_rules/rules_graph.py)) + vendored `graph.json`:

| Field | Contract |
|---|---|
| `nodeKind` | `section` (`^\d{3}$`); `keyword` (only `702.x`); `rule` (`\d{3}.\d+`); `subrule` (lettered) |
| `sectionReferences` | From `See section N` → mapped root `N00` when present (e.g. 8 → 800) |
| `overrides` / `OVERRIDES` | Strict cues only (`instead of`, `notwithstanding`, `takes precedence`) — **not** `except as` |
| `layer` | Continuous-effect `"1"`..`"7"` on `613.1a`–`g` (never chapter id `"613"`) |
| `REQUIRES_CHECK` | Catalog [`requires_check.json`](../../../backend/app/data/comprehensive_rules/requires_check.json) only |

Round-trip: `backend/tests/test_graph_fidelity.py`.

## CoverageRegime vs scope (honesty)

The CR document alone is **not** Turing-complete: it is a finite DAG of transitions. Turing-completeness (Churchill et al., 2019) is about **instantiated card configurations**, not interpreting the rulebook. Realistic Commander questions (~100-card deck, ~10–30 cards in active zones) yield a **small natural closure**.

**This pipeline is not a game engine (Forge/XMage).** The graph delivers a complete reachable closure; the LLM **reasons** over that text. “Use the whole graph” means uncapped traversal under follow policy — not dumping 5k nodes into the prompt.

Orthogonal axes on every turn:

| Field | Values | Meaning |
|---|---|---|
| `scope` | `local` \| `global` | Complexity / undecidable class (former `regime`) |
| `questionKind` | `rule_interpretation` \| `state_resolution` | From classify (user-driven) |
| `regime` (`coverageRegime` / `explanationCoverage`) | `guaranteed` \| `best_effort` \| `insufficient` | **Explanation-only** catalog honesty (auditor/pins) — not game validity |
| `resolutionStatus` | trail `outcome` | Mechanical result from the Rules Engine |
| `engineAnswered` | boolean | `answered` + `trailValidation.ok` — forbids Insufficient; documentary gaps do not demote Confirmed |
| `processingResult` | `{ resolution, explanation }` | Mechanical status vs explanation/citation quality (independent) |
| `coverageCause` | `catalog_gap` | Soft cause when `best_effort` / explanation insufficient |
| `insufficientReason` | `pathological_state` | Only when explanation regime is insufficient **and** engine did not answer |
| `degraded` / `degradedReason` | `parse_failure` \| `citation_warning` | Output quality — **does not** rewrite regime |

Derivation (graph + complexity_class — no domain maps / no curated card constructions):

- `best_effort` + `coverageCause=catalog_gap` — unresolved gaps / missing REQUIRES_CHECK / pin overflow (decidable; curation incomplete)
- `insufficient` + `pathological_state` — `COMPLEXITY_PREFIXES` proxy (`706`/`613`/`614`) when closure hits ≥2 prefixes
- `guaranteed` — clean closure, not pathological (zero REQUIRES_CHECK OK)
- Parse/citation failure → keep auditor `regime`; set `degraded=true` + `degradedReason`; verdict **Conditional** (not Insufficient) when coverage was guaranteed

Curation ceiling for `REQUIRES_CHECK` edges is finite (~45–70). Confirmed only when `regime === guaranteed` and not degraded. UI: Catalog-guaranteed / Dynamic path (+ Catalog gap) / Insufficient coverage (+ reason).

## Decision / answer

- If `auditor.coverage === complete` **or** `engineAnswered` → **skip** `llm_decision_reasoning`; then `llm_generate_answer`
- Otherwise decision generate is capped (~200 tokens), purpose `need_more_data`
- Output budget for answer/enrichment: **`maxTokens: 256`** (`EXPLANATION_MAX_TOKENS`)

## Citations / verdict

When `engineAnswered`: chronology is built by `answer-integrity` (`buildNarrativeFromTrail` + `renderChronology`) and **held as SoT** (skips `llm_decision_reasoning`); live tokens are enrich stream (`maxTokens: 768`). Successful enrich persists streamed raw and **omits** live `done.finalText` (Thinking/Answer stay as streamed). Empty gloss / integrity fail → think prefix + chronology via `done.finalText` (`deterministic_fallback`) while `resolution` stays `answered`. Final cites = `trail ∩ injectedRuleRefs − omittedPinRefs`. Citation honesty: non-leaf numeric paths (`704`, `704.5` — no letter suffix) and unapplied 704.5 siblings (e.g. `704.5f` when trail used `704.5g`) do not trigger `missing_requires_check_citations`; if a warning remains, `## Missing info` mirrors it.

Without engine: streamed Markdown sections (no reasoning preamble) → parse → `validateCitationsByTier`; Confirmed only if `guaranteed`; `best_effort` → Conditional; `insufficient` → Insufficient. Trace includes `processingResult` (`resolution` / `generation` / `explanation.integrityOk` / `output.finalAnswerSource`), `narrativeStepCount`, `degraded`, `explanationRegime`, `engineAnswered`.

Pin overflow: forced pins exceed **prompt** budget → `pinOverflow` → **explanationRegime** `insufficient` + `omittedPinRefs` / `coverageCause: catalog_gap`. When `engineAnswered`, do **not** rewrite Answer-span `regime` as mechanical failure; `StoredTurn.coverageRegime` is explanation-only. Trail pins replace catalog siblings.

Structural prune keep: if combat has `wasBlocked && currentBlockerIds=[]`, auditor `structuralKeepRefs` retains `510.1b` + `510.1c` (contrast) under soft max — not a domain keyword table.

**Architecture (Rules Engine refactor):** `REQUIRES_CHECK` / auditor coverage are **explanation-only**. The browser Rules Engine schedules combat damage and SBAs (`704.3`) natively — it does **not** read `requires_check.json` to decide when to stabilize. Keyword nodes (`702.4b`, `702.7b`) no longer carry operational SBA edges. `requiredChecksRole: explanation_pins_only`.

Trace honesty: auditor detail exposes `dependencyClosure` (`complete` | `best_effort` | `incomplete`) and `explanationScope: retrieved_rule_graph`. Do **not** read `coverageRegime: guaranteed` as normative coverage of the game — only as retrieved-graph dependency closure for narration. System prompt uses the same wording.

When GameState `canResolve` is false: try a decisive Hypothesis Overlay simulation for `combat_result`; otherwise clarify **before** RAG/expand/auditor so “guaranteed” cannot appear on an incomplete combat.

## Generation budget

If `finishReason=length`: **no continuation / second `llm_generate_answer` span**. Record `finishReason` on the **same** Answer span.

- **engineAnswered:** discard incomplete enrichment; keep deterministic chronology; turn still `done` (`deterministic_fallback`). Never `prompt_generation_budget` for mechanical answers.
- **Non-engine:** usable Markdown → `ok: true` + `generation_truncated`; empty/unparseable → `ok: false` + `prompt_generation_budget`.

## Traversal + auditor

- Expand: **full BFS** under edge-follow policy (no `maxRules` / `maxDepth` / `maxTokens`); `budgetHit` always false
- Prompt-only token budget (`PROMPT_CLOSURE_MAX_TOKENS`) with pin/tier ordering
- Auditor soft max relevant ~10; auditor `maxRounds=2`
- Pathology via auditor `isComplexityClass` (`COMPLEXITY_PREFIXES`); no separate `pathology` span
- `scope=global` for complexity_class / `pathological_state`

Sources: `graph-expand.ts`, `rules-auditor.ts`, `citation-validate.ts`, `agent-orchestrator.service.ts`, `answer-postprocess.ts`, `requires_check.json`.
