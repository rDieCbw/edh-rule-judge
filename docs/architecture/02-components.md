# 02 — Components

Each component has a single responsibility. New domains add intents, tools, and corpora; they do not fork the AI runtime.

## Angular Application

**Location:** `frontend/` (browser)

**Responsibilities:**

- Render chat UI, model download progress, and settings
- Capture user input and display streamed assistant output
- Host and wire Local AI Runtime, Orchestrator, MCP Client, and RAG Engine
- Call the data gateway only through MCP Client or thin REST clients with **tool parameters**, never full prompts
- Persist UI preferences locally

**Does not:** run embeddings/inference itself (delegates to Local AI Runtime / Embedding Engine); call Scryfall/Spellbook directly from the browser in production flows (goes through gateway).

---

## Local AI Runtime

**Location:** browser (WebLLM)

**Responsibilities:**

- Load chat models via Model Manager
- Run token generation and streaming callbacks
- Expose a stable chat/completion API to Agent Orchestrator
- Report readiness, device capability (WebGPU), and errors

**Does not:** decide which tools to call; fetch remote MTG data; store conversation history (Orchestrator/persistence owns that).

---

## Model Manager

**Location:** browser

**Responsibilities:**

- Catalog supported chat and embedding models (ids, sizes, licenses)
- Download and cache weights (Cache API / OPFS)
- Verify integrity/version metadata after download
- Evict or update models on version bump
- Gate orchestration until required models are ready

**Does not:** perform inference; talk to the FastAPI gateway about prompts.

---

## Agent Orchestrator

**Location:** browser

**Responsibilities:**

- Own the turn lifecycle: receive user message → classify intent → plan → retrieve → call tools → generate answer
- Assemble prompts from retrieved context + tool results (prompts stay local)
- Coordinate Local AI Runtime, Local RAG Engine, Intent Router, and MCP Client
- Write turn history to IndexedDB

**Does not:** implement vector math itself; proxy external HTTP; classify intent with backend AI.

---

## Intent Router

**Location:** browser

**Responsibilities:**

- Map a user utterance (and optional conversation cues) to a domain intent: `rules` initially; later `deckbuilding`, `synergy`, `combo`, `clarify`, `out_of_scope`
- Select the tool subset and RAG corpus for that intent
- Remain replaceable (heuristic → local LLM classifier) without changing Orchestrator contracts

**Does not:** execute tools; generate final answers; call the gateway.

---

## MCP Client

**Location:** browser

**Responsibilities:**

- Connect to the FastAPI MCP Server over HTTP/SSE (same origin via `/api`)
- List tools/resources and invoke tools with structured arguments
- Normalize tool errors for the Orchestrator
- Enforce that only declared tool schemas are sent (no free-form prompt forwarding)

**Does not:** invent tools locally that hit public APIs without going through the gateway; embed or rerank.

---

## MCP Server

**Location:** FastAPI backend

**Responsibilities:**

- Expose MTG data capabilities as MCP tools/resources
- Validate arguments and delegate to Scryfall / Spellbook integrations
- Mirror existing REST capabilities (no duplicate business logic)
- Return JSON-serializable, normalized payloads

**Does not:** run AI; interpret natural language; choose which tool the agent “should” call.

---

## Local RAG Engine

**Location:** browser

**Responsibilities:**

- Ingest, chunk, and index the Comprehensive Rules Knowledge Base
- Query the local vector index; optional semantic rerank
- Return ranked passages to the Orchestrator
- Support additional corpora later under the same API (e.g. glossary, domain notes)

**Does not:** call external embedding APIs; store indexes on the server.

---

## Embedding Engine

**Location:** browser (Transformers.js + ONNX Runtime)

**Responsibilities:**

- Load embedding (and optional reranker) models via Model Manager
- Embed document chunks and queries
- Provide vectors to Local RAG Engine

**Does not:** own persistence of the index; generate chat answers.

---

## Tool Registry

**Location:** browser (client-side catalog; schemas aligned with MCP Server)

**Responsibilities:**

- Hold typed tool descriptors (name, domain tags, input/output schemas, descriptions for the LLM)
- Filter tools by active intent/domain
- Stay in sync with MCP Server tool list (discovery at session start)

**Does not:** execute tools (MCP Client does); implement HTTP.

---

## FastAPI Data Gateway

**Location:** `backend/`

**Responsibilities:**

- Host REST routers (preserve existing endpoints)
- Host MCP Server transport endpoints
- CORS, validation, serialization, optional caching
- Isolate external API clients

**Does not:** install or run AI/ML libraries; store user chats or embeddings.

---

## Scryfall Integration

**Location:** `backend/app/services/` + `scryfall_client.py`

**Responsibilities:**

- HTTP access to `api.scryfall.com` for cards, rulings, symbols, catalogs
- Map gateway routes/MCP tools to Scryfall paths
- Normalize errors to gateway HTTP/MCP errors

**Does not:** decide deck strategy; embed card text for RAG on the server.

---

## Commander Spellbook Integration

**Location:** `backend/app/services/` + `spellbook_client.py`

**Responsibilities:**

- HTTP access to Commander Spellbook backend (variants, features, decks utils, etc.)
- Power existing REST and future MCP tools for combo/synergy domains
- Keep snake_case response conventions already used by Spellbook routes

**Does not:** classify brackets with local AI (remote Spellbook `estimate-bracket` remains an external deterministic API, not backend ML).

---

## Comprehensive Rules Knowledge Base

**Location:** client-side corpus (source files/assets + IndexedDB index)

**Responsibilities:**

- Provide the authoritative rules text for RAG (Wizards Comprehensive Rules)
- Version the corpus so clients can detect and re-index
- Be segmentable into stable chunks (rule numbers / sections)

**Does not:** live as a server-side vector DB; get interpreted by backend AI.

---

## Component ownership summary

| Component | Process |
|-----------|---------|
| Angular Application | Browser |
| Local AI Runtime | Browser |
| Model Manager | Browser |
| Agent Orchestrator | Browser |
| Intent Router | Browser |
| MCP Client | Browser |
| Tool Registry | Browser |
| Local RAG Engine | Browser |
| Embedding Engine | Browser |
| Comprehensive Rules KB (index + query) | Browser |
| FastAPI Data Gateway | Server |
| MCP Server | Server |
| Scryfall Integration | Server |
| Commander Spellbook Integration | Server |
