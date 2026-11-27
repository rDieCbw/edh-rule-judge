# Magic AI — Architecture

Architectural specification for **Magic AI**: a Magic: The Gathering assistant whose intelligence runs exclusively in the user's browser. The initial product is a **rules chatbot**; the same core evolves into deckbuilding, synergy analysis, and combo discovery without rebuilding the system.

## Non-negotiable principles

1. **All AI runs in the browser.** Inference, NLU, intent, planning, tool orchestration, embeddings, RAG indexing/search/rerank, rules reasoning, and answer generation happen on the client.
2. **FastAPI is a data gateway only.** It may proxy, cache, normalize, validate, paginate, serialize, and expose REST/MCP tools. It must never run LLM inference, embeddings, vector search, AI reranking, intent classification, or strategic deckbuilding decisions.
3. **Privacy by design.** Full conversation history and prompts are not sent to the backend. The frontend sends only the parameters required for each data query.
4. **No cloud inference fallback.** Model weight downloads are allowed; inference stays local. No external embedding stores.
5. **Incremental delivery.** Implement only the explicitly requested stage. Preserve existing REST endpoints. Do not invent premature abstractions.

## Document index

| Doc | Topic |
|-----|--------|
| [01-overview.md](./01-overview.md) | Vision, local vs backend boundary, path to deckbuilder |
| [02-components.md](./02-components.md) | Responsibilities of every architectural component |
| [03-data-flows.md](./03-data-flows.md) | Architecture diagram and question sequence |
| [04-contracts.md](./04-contracts.md) | Communication contracts between components |
| [05-persistence.md](./05-persistence.md) | Local persistence strategy |
| [06-model-management.md](./06-model-management.md) | Model download, versioning, and lifecycle |
| [07-source-updates.md](./07-source-updates.md) | Updating Scryfall, Spellbook, and Rules KB |
| [08-testing-strategy.md](./08-testing-strategy.md) | Test layers and ownership |
| [09-roadmap.md](./09-roadmap.md) | Incremental implementation sequence |
| [10-local-vs-global.md](./10-local-vs-global.md) | Local vs global regimes, Turing-completeness, closure budget |
| [../reference/README.md](../reference/README.md) | **Living API reference** (every production symbol) + flow diagrams |

## Fixed decisions

| Concern | Decision |
|---------|----------|
| Chat history & vector index | IndexedDB |
| Model weights | Cache API / OPFS via WebLLM and Transformers.js |
| MCP transport (initial) | HTTP/SSE from browser to FastAPI (same origin via `/api` proxy) |
| Initial MCP tools | Mirror of existing REST endpoints (cards, rulings, spellbook) |
| Initial RAG corpus | Comprehensive Rules only (chunk + embed on client) |
| Extensibility | Domains: `judge` \| `out_of_scope` (deckbuilding later) |
| Turn classify | Single on-device LLM JSON classify (no tinyld / keyword regex routing) |
| Tool / corpus plan | Full security-allowlisted MCP inventory on answer path; corpus from classify |

## Current baseline (audit summary)

- Backend: FastAPI data gateway — REST + Streamable HTTP MCP (`/api/mcp`); Scryfall, Commander Spellbook, Comprehensive Rules. No AI inference libraries.
- Frontend: Angular 22 chat app with WebLLM (chat), Transformers.js (multilingual embeddings), local RAG (hybrid BM25 + vectors), MCP client, Tool Registry, Agent Orchestrator, Flow Trace UI.
- Classify path: `mcp_sync` → LLM classify → language / ambiguity / intent → `entity_extract` + selective research tools → RAG → answer with selective tools → citation extract → IndexedDB persist.
- Glossary: backend flat JSON SoT (`lookup_glossary`) with online fill-on-miss.
- Living docs: regenerate with `./scripts/docs/generate-all.sh` (see [`docs/reference/README.md`](../reference/README.md)).
