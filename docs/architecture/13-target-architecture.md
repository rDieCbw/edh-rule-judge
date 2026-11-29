# 13 — Target architecture (Rules Engine refactor)

**Status:** Phase B deliverable. Implementation proceeds incrementally C→I; first engine vertical = combat double-strike.

## 1. Inventory summary

See [12-inventory.md](./12-inventory.md).

## 2. Architectural diagnosis

The product conflated **normative knowledge retrieval** with **game execution**. RAG/graph prune shaped answers; `requires_check` pretended to be an SBA scheduler; the LLM sometimes narrated over a wrong trail. Target: deterministic browser engine owns calculation; AI owns interpretation and explanation only.

## 3. KEEP / REFACTOR / MERGE / REMOVE / RESEARCH

Canonical lists live in [12-inventory.md](./12-inventory.md).

## 4. Module layout (frontend)

```text
core/knowledge/      # Optional thin CR id lookup wrappers (doc)
core/rag/            # Embed + retrieve + expand/prune — EXPLANATION ONLY
core/facts/          # Fact ledger (known | inferred | unknown)
core/game-state/     # Canonical model, validators, builders (no execution)
core/engine/         # Deterministic Rules Engine
core/engine/events/  # GameEvent + apply + trail helpers
core/engine/combat/  # Combat damage assign/deal
core/engine/sba/     # stabilizeGame / 704.3 loop
core/ai/             # Orchestration stages, WebLLM, Flow Trace
core/mcp/            # Research tools (data)
```

Backend remains gateway-only (`comprehensive_rules`, `glossary`, cards MCP).

## 5. Dependency diagram

```mermaid
flowchart TB
  subgraph browser [Browser]
    orch[AI_Orchestrator]
    facts[Fact_Ledger]
    gs[GameState]
    eng[Rules_Engine]
    ev[Event_Trail]
    rag[RAG_Graph_Explain]
    orch --> facts --> gs --> eng --> ev
    orch --> rag
    ev --> orch
  end
  subgraph gateway [FastAPI_Gateway]
    cr[CR_Graph_JSON]
    api[Scryfall_Glossary_MCP]
  end
  rag -.->|fetch_index| cr
  orch -.->|research| api
```

## 6. Processing flow (8 stages)

1. Input interpretation  
2. Research planning (tools as needed)  
3. Entity resolution  
4. Canonical GameState construction (fact ledger)  
5. State validation (decisive unknowns → clarify/conditional)  
6. Programmatic resolution (**engine only**)  
7. Resolution trace (typed events)  
8. AI explanation (trail + GS + KB cites; no retroactive mutation)

## 7. GameState proposal

- **Canonical location:** `GameObject.zone` (+ ZCC); player zone lists / stack array are projections kept in sync by helpers.
- **Characteristics:** printed (`card`) vs `computed` (derived); layers 613 = future Continuous Effects Engine.
- **CombatAttacker:** `defender`, `wasBlocked`, `declaredBlockerIds`, `currentBlockerIds`, assignment order.
- **Fact ledger:** decisive slots only (`known|inferred|unknown` + source); anonymous N/N = abstract creatures, not assumed tokens.
- Ambiguous combat phrasing (“enfrentando”) → unknown decisive, not silent attacker/blocker invention.

## 8. Rules Engine proposal

Event-oriented subsystems (vertical 1 = combat + SBA):

```text
assignCombatDamage → dealCombatDamage → stabilize(SBAs) → maybe second damage step
```

- First/double strike eligibility from **object data**, not “execute 702.4b”.
- SBA loop is native (`704.3`); never scheduled via `requires_check`.
- Normative refs attached to emitted events for explanation.

## 9. Test strategy

- Unit: fact ledger, combat assign/deal, stabilize, trail validate.  
- Integration: board extract → engine → trail (no LLM).  
- Regression: prior traces (empty blockers, lethal 704.5g, second step 0).  
- Priority list: turn, combat, first/double strike, assignment, SBA, lethal, then keywords/stack/layers.  
- Forge/XMage: conceptual notes + one aligned fixture; no GPL copy.

## 10. Migration plan

| Phase | Deliverable | Gate |
|-------|-------------|------|
| C | KB: strip operational keyword→SBA edges; document explanation-only auditor | Specs green |
| D | Fact ledger + CombatState + honest builder | Ambiguous combat → unknownSlots |
| E | `core/engine` combat vertical | Aceite 2/2 vs 1/1 without LLM |
| F | Typed events + trail validator | Bad trail blocks Confirmed |
| G | Orchestrator wires stages; coverage ≠ engine | Flow Trace intact |
| H | Remove operational requires_check consumers where migrated | No new artificial catalogs |
| I | Test battery + living docs | `generate-all.sh --check` |

## Static knowledge vs runtime

| Static KB | Runtime |
|-----------|---------|
| CR text, graph REFERENCES/PART_OF | GameState |
| Lexical + semantic indexes | Rules Engine |
| Oracle/Scryfall | Events + Trail |
| Glossary | |

Pruning AI context never changes engine coverage. `coverage: complete` means explanation documentation quality only.
