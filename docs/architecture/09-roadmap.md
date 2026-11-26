# 09 — Incremental roadmap

Development is strictly incremental. Execute only the stage explicitly requested. Do not implement later stages early.

## Completed

| Stage | Deliverable |
|-------|-------------|
| **0 — Audit** | Technical inventory of monorepo (structure, REST, deps, gaps) |
| **1 — Architecture spec** | This `docs/architecture/` set |

## Planned sequence

### Stage 2 — MCP tool contracts (spec + schemas only or thin registry)

- Formalize tool names/schemas mirroring existing REST
- Client Tool Registry types; server-side tool descriptors
- No LLM, no RAG yet
- Tests: schema fixtures / contract snapshots

### Stage 3 — MCP Server (FastAPI) + MCP Client (Angular)

- HTTP/SSE MCP transport under gateway
- Tools delegate to existing Scryfall/Spellbook services
- Angular MCP Client lists/calls tools with structured args
- Preserve all current REST endpoints
- Tests: mocked tool calls; privacy check (no prompt fields)

### Stage 4 — Model Manager + Local AI Runtime

- WebLLM integration behind Local AI Runtime port
- Model catalog, download progress UI hooks, Cache/OPFS
- Fake runtime for CI
- Tests: state machine; readiness gating

### Stage 5 — Embedding Engine + Local RAG + Rules KB ingest

- Transformers.js + ONNX embeddings
- Chunk Comprehensive Rules; IndexedDB index
- `retrieve` API for Orchestrator
- Tests: chunker + fake embeddings + ranking

### Stage 6 — Intent Router + Agent Orchestrator (rules domain)

- Intent `rules` / `clarify` / `out_of_scope`
- Turn loop: retrieve → tools → generate
- IndexedDB chat persistence
- Tests: orchestrated turns with fakes

### Stage 7 — Chat UI

- Angular chatbot page/routes
- Stream tokens, tool status, model download UX
- Wire to Orchestrator only
- Tests: component tests with stub Orchestrator

### Stage 8 — Gateway hardening

- CORS methods include required POSTs (or document same-origin-only)
- Optional response cache
- Production nginx `/api` reverse proxy
- Backend pytest suite for existing routes
- Async HTTP client evaluation if needed

### Stage 9+ — New domains (no core rewrite)

| Domain | Additions |
|--------|-----------|
| Deckbuilding | Intent + tools already mostly present (cards/catalogs); UI + prompts |
| Synergy | Intent + Spellbook feature/variant tools |
| Combo | Intent + find-my-combos / variants tools; optional extra corpus |

Each domain: new Intent Router entries, Tool Registry tags, prompts — same Runtime, RAG engine, MCP, and gateway.

## Explicit backlog (known issues from audit)

Track separately; fix in Stage 8 or earlier if a stage depends on them:

1. CORS `allow_methods=["GET"]` vs existing POST routes
2. No gateway cache
3. Synchronous `httpx` in async app
4. Production nginx without `/api` proxy
5. Zero backend tests
6. No Comprehensive Rules asset yet

## Stop conditions

After each stage:

1. List modified files
2. Explain decisions
3. Run pertinent tests; report pass/fail
4. List limitations
5. **Wait** for the next instruction — do not auto-advance
