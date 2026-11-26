# 01 — Overview

## Product vision

**Magic AI** is a specialized Magic: The Gathering assistant. The first shippable product is a **chatbot for Comprehensive Rules questions**: the user asks in natural language; the client retrieves relevant rules passages, optionally fetches card/ruling data via tools, and generates an answer locally.

The same architecture must absorb later domains without a rewrite:

- Deckbuilding assistance
- Synergy analysis
- Combo discovery (Commander Spellbook–backed)

Domains plug in as new **intents**, **tools**, and optionally **RAG corpora**, not as parallel AI stacks.

## Stack

| Layer | Technology | Role |
|-------|------------|------|
| UI | Angular | Chat UX, settings, model status |
| Local inference | WebLLM | Chat LLM in-browser |
| Embeddings / aux models | Transformers.js + ONNX Runtime | Chunk embeddings, optional rerank |
| Tool protocol | MCP | Discover and invoke data tools |
| Data gateway | FastAPI | REST + MCP Server; Scryfall & Spellbook proxies |
| Knowledge | Comprehensive Rules (client-indexed) | Primary RAG corpus for rules chat |

## Local vs backend boundary

### Runs in the browser (client hardware)

- LLM inference and streaming tokens
- Natural language understanding and intent identification
- Query planning and tool orchestration
- Embedding generation, chunking, indexing
- Vector search and semantic reranking
- Rules/interaction reasoning and final answer text
- Conversation history storage (local only)

### Runs on the FastAPI gateway

- Outbound HTTP to Scryfall and Commander Spellbook
- Parameter validation and response normalization
- Optional response caching and pagination
- REST API exposure (existing endpoints preserved)
- MCP Server exposing the same data capabilities as tools

### Explicitly forbidden on the backend

- LLM inference or cloud LLM proxies
- Embedding generation or vector databases
- AI-based intent classification or answer generation
- Strategic deckbuilding decisions by AI
- AI-related Python dependencies

## Privacy model

```
User message ──► Local Orchestrator ──► Local LLM / RAG
                      │
                      ├── tool args only (e.g. card name, query string)
                      ▼
                 FastAPI Gateway ──► External APIs
```

- Prompts, chat transcripts, embeddings, and retrieved chunks never leave the device.
- Gateway requests carry only structured tool parameters needed to fetch public MTG data.

## Evolution path (without rebuilding)

1. **Rules domain** — Intent `rules`; RAG over Comprehensive Rules; tools: cards + rulings.
2. **Deckbuilding domain** — Intent `deckbuilding`; tools: cards search/collection, catalogs; new UI surfaces.
3. **Synergy / combo domains** — Intents `synergy` / `combo`; tools: Spellbook variants, features, find-my-combos.

Shared spine: Angular UI → Agent Orchestrator → Intent Router → Local AI Runtime + Local RAG + MCP Client → FastAPI MCP/REST → external APIs.

## Alignment with current codebase

Today the monorepo already provides the **data gateway** half (REST proxies and Pydantic schemas). The **local AI half** does not exist yet and will be added only in later incremental stages. This specification defines that target without implementing it.
