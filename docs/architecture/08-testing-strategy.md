# 08 — Testing strategy

Every implemented feature gets tests. AI correctness is validated with **mocks and fixtures** so CI does not require WebGPU or multi-gigabyte weight downloads.

## Layers

| Layer | Where | Tools | Focus |
|-------|--------|-------|--------|
| Unit — gateway | `backend/` | pytest (to be added) | Services, schema validation, error mapping |
| Unit — client AI | `frontend/` | Vitest | Intent Router, Tool Registry, Orchestrator state machine, RAG chunking |
| Contract — MCP | both | pytest + Vitest | Tool schemas match; `tools/call` args/results |
| Integration — gateway | `backend/` | pytest + httpx/respx | Scryfall/Spellbook clients with mocked HTTP |
| Integration — proxy | compose/dev | manual or Playwright later | `/api` proxy reaches FastAPI |
| E2E chat (optional) | frontend | Playwright later | UI flow with **stub** Local AI Runtime |

## Backend (FastAPI)

**Current gap:** no tests under `backend/`.

**When adding tests (later stages):**

- Preserve behavior of all existing REST endpoints
- Mock `scryfall_request` / `spellbook_request`; assert path, params, status mapping
- MCP Server tests: list tools, call each tool with valid/invalid args, ensure no AI imports in `requirements.txt`
- Do **not** add torch/transformers/openai to satisfy tests

## Frontend (Angular)

**Current:** `app.spec.ts` smoke only.

**Target for AI stages:**

| Module | Test approach |
|--------|----------------|
| Intent Router | Fixture utterances → expected domain + allowlist |
| Tool Registry | Filter by domain; syncFromMcp merge |
| Orchestrator | Fake Runtime + Fake RAG + Fake MCP; assert event order |
| RAG chunker | Deterministic segmentation of sample rules text |
| Embedding Engine | Mock embedder returning fixed vectors; search ranking |
| Model Manager | Fake storage; download state machine transitions |
| Privacy | Assert Orchestrator/MCP Client never HTTP-posts `message` or `messages` arrays to `/api` |

## Local AI Runtime testing

- Default CI uses a **FakeLocalAiRuntime** that returns scripted tokens / tool_calls
- Optional manual/nightly job may run WebLLM on a GPU runner; not a merge gate
- Never call cloud LLM APIs in tests

## MCP contract tests

Shared JSON Schema (or OpenAPI-derived) fixtures for each tool:

1. Backend: tool invocation returns payload validating against response schema
2. Frontend: Tool Registry descriptors match the same input schemas
3. Drift fails CI when REST handler and MCP tool diverge

## What “done” means for a feature stage

1. Code + tests for that stage only
2. Relevant unit/contract tests green
3. Document limitations (e.g. “WebLLM not loaded in CI”)
4. Stop; wait for the next explicit stage instruction

## Non-goals for testing

- Measuring generative answer quality with online judges
- Load-testing Scryfall from CI
- Requiring real model weights in every developer clone (use fakes; document optional download)
