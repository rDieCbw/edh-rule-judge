# 12 — Architectural inventory (Rules Engine refactor)

**Status:** Phase A deliverable. Classification only — no destructive removals in this phase.  
**Boundary:** AI, embeddings, RAG, GameState resolution, and Rules Engine run in the **browser**. Backend is a data gateway (CR text/graph, glossary, Scryfall/MCP).

## Diagnosis (confirmed)

| Symptom | Root cause | Layer that must own the fix |
|---------|------------|------------------------------|
| `anon_0 → p1` ×2, no creature damage, no SBA | `board-extract` leaves `blockers: []` when phrasing lacks block regex; combat path treats as unblocked | GameState builder + Combat Engine |
| Assumptions invent tokens / empty zones / “no combat” | Default assumption strings in defaults + board-extract | Fact ledger / builder |
| `510.1c/d` dropped | Auditor relevance prune; not `mustKeep` | Explanation coverage only — **not** engine execution |
| `510.4` missing from prompt, still `guaranteed` | Pins = REQUIRES_CHECK **targets**; sources truncated without `pinOverflow` | Explanation path |
| `requires_check` as SBA lifecycle | Manual edges `702.4b → 704.5*` duplicate native engine duty | Remove as **execution** mechanism (Phase H) |

## Component inventory

### KEEP (architecturally correct; retain)

| Component | Path | Responsibility | Consumers |
|-----------|------|----------------|-----------|
| WebLLM runtime + worker | `frontend/.../ai/ai-runtime*.ts`, `workers/` | Local chat inference | Orchestrator |
| Embedding engine | `embedding-engine.service.ts`, `model-*` | Local vectors | Local RAG |
| Local RAG index/retrieve | `local-rag-engine.service.ts`, `hybrid-retrieve.ts`, `*-search.ts`, `rules-chunker.ts` | Explanation retrieval | Orchestrator (explain) |
| CR document + parser | `backend/.../comprehensive_rules.py`, `parser.py`, `latest.*` | Normative text SoT | FE RAG index, MCP |
| Graph document artifact | `graph.json`, `rules_graph.py` (REFERENCES/PART_OF/…) | Documentary navigation | FE expand (explain) |
| MCP allowlist + executor | `frontend/.../mcp/*`, `backend/app/mcp/*` | Data tools only | Research stage |
| Flow Trace | `turn-trace.ts`, chat panel | Observability | UI |
| Glossary SoT | `backend/.../glossary`, MCP `lookup_glossary` | Keyword → rule id | Research |
| Browser-only AI boundary | `docs/architecture/01-overview.md` | Non-negotiable | All |

### REFACTOR (needed; wrong ownership or shape)

| Component | Path | Current | Desired |
|-----------|------|---------|---------|
| Orchestrator | `agent-orchestrator.service.ts` | Monolithic submitTurn mixes RAG coverage with resolution | 8 stages; engine after validate; RAG only for explain |
| GameState types/schema | `game-state.types.ts`, `schema.ts`, `defaults.ts` | Situational snapshot; dual zone truth; weak combat | Canonical GS; fact ledger; CombatState 509.1h |
| Board extract / state-build | `board-extract.ts`, `state-build.ts` | Heuristics invent roles/assumptions | Provenance; decisive unknowns |
| Situational resolver | `resolver/resolve-situational.ts` | Monolithic TBA/SBA/stack | Facade → `core/engine/*` subsystems |
| Combat damage | `resolver/combat-damage.ts` | Correct blocked path exists but fed empty blockers | Combat Engine + wasBlocked fields |
| Rules auditor + coverage | `rules-auditor.ts`, citation validate | Soft-equates coverage with “can answer” | Explanation integrity only |
| Graph expand plan | `graph-expand.ts` phased plan | Reads like execution script (Apply 702.4b…) | Explanation outline only |
| Judge prompts / answer gates | `judge-prompt.ts`, `answer-schema.ts` | Coverage regimes gate verdict | Trail-first for state_resolution |
| `requires_check` catalog | `requires_check.json` + `_add_requires_check_edges` | Mixed operational + documentary | Documentary citation aids **or** empty operational use; engine never consults |

### MERGE

| Items | Into | Why |
|-------|------|-----|
| Interpretation plan builders in `judge-prompt` / `interpretation-plan` / `graph-expand` | Single explanation-plan module under `core/rag` or `core/judge` | Duplicated “Apply/Consult” semantics |
| `answer-postprocess.ts` helpers still imported by orchestrator/answer-schema | `answer-schema.ts` + thin citation utils | Deprecated Markdown path; consolidate types |

### REMOVE (after Phase H migration)

| Item | Why | Blockers |
|------|-----|----------|
| Operational use of `REQUIRES_CHECK` as SBA/combat lifecycle | Engine must know stabilize/combat natively | Auditor gaps, pins, citation tiers, combat-sba specs, interpretation anchors |
| Keyword→SBA edges (`702.4b`/`702.7b` → `704.5*`) | Artificial execution graph | Graph regen + FE tests |
| Dead assumption strings that contradict combat_result | Invent facts | Builder rewrite |

Do **not** delete `graph.json` REFERENCES/PART_OF. Do **not** remove RAG.

### RESEARCH

| Source | Topics |
|--------|--------|
| `research/mtg-engines/forge` | Game state, combat, SBA loop, events (concepts; GPL — no code copy) |
| `research/mtg-engines/mage` | Test scenarios, stack, layers |
| `docs/architecture/11-game-state-engine-notes.md` | Field checklist already mapped |

## Dependency sketch (current)

```text
UI → Orchestrator
  → Intent/Extract/MCP research
  → RAG retrieve → graph_expand → auditor (REQUIRES_CHECK coverage)
  → board-extract → resolve-situational
  → prompt (pins from requiredChecks) → LLM answer
```

**Problem:** auditor/RAG sit on the critical path as if they authorize resolution.

## Desired dependency sketch

```text
UI → Orchestrator stages 1–5 (interpret → research → facts → GS → validate)
  → Engine (stage 6) → Events/Trail (7) → LLM explain (8) + RAG/graph cite
```

## Hypothesis confirmed

`requires_check.json` mixes layer order, replacement, commander identity, and SBA-after-keyword into one “mandatory check” edge type consumed by the auditor as execution coverage. That duplicates native engine responsibilities and must not gate combat calculation.
