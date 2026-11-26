# 05 — Local persistence strategy

All conversational and AI artifacts stay on the client. The FastAPI gateway does not persist chats, embeddings, or prompts.

## Storage map

| Data | Store | Owner |
|------|--------|--------|
| Conversation turns & tool traces | IndexedDB | Agent Orchestrator |
| UI preferences (theme, model id) | IndexedDB or `localStorage` | Angular Application |
| RAG chunk metadata + vectors | IndexedDB | Local RAG Engine |
| Corpus version markers | IndexedDB | Local RAG Engine |
| Chat / embedding model weights | Cache API / OPFS (via WebLLM & Transformers.js) | Model Manager |
| Comprehensive Rules source text | App asset and/or IndexedDB blob | Rules KB ingest pipeline |

## IndexedDB databases (logical)

### `magic-ai-chat`

- **Object stores:** `conversations`, `turns`
- **Keying:** `conversationId`, `turnId`
- **Retention:** user-controlled clear; no automatic upload
- **Contents:** messages, intent labels, tool traces with **arguments only** (already public query params)

### `magic-ai-rag`

- **Object stores:** `corpora`, `chunks`, `vectors` (or a single store with vector + meta)
- **Initial corpus:** `comprehensive_rules`
- **Fields per chunk:** `id`, `corpusId`, `ruleRef`, `text`, `embedding`, `modelId`, `corpusVersion`
- **Query:** in-browser nearest-neighbor over stored vectors (exact or approximate; implementation stage chooses library, contract stays retrieve/topK)

### `magic-ai-models` (metadata only)

- **Object stores:** `installed`
- **Fields:** `modelId`, `kind` (`chat` | `embedding` | `rerank`), `version`, `bytes`, `installedAt`, `storageBackend` (`cache` | `opfs`)
- Weights themselves live in Cache API / OPFS, not duplicated as IndexedDB blobs unless a library requires it

## What is never persisted on the server

- User messages and assistant answers
- System prompts and few-shot examples
- Embeddings and vector indexes
- Tool-planning chain-of-thought

Gateway may cache **public** Scryfall/Spellbook HTTP responses (card JSON, etc.) with TTL — that is data caching, not AI state.

## Privacy and export

- Optional future “export conversation” stays a **local file download**
- Clearing site data removes chat, RAG index, and cached weights
- No account-linked sync in the initial product

## Failure modes

| Condition | Behavior |
|-----------|----------|
| IndexedDB quota exceeded | Surface error; allow clear corpus/chat; do not fall back to server storage |
| Private browsing / blocked storage | Degraded mode: session-only memory; warn that history and index will not survive reload |
| Corrupt vector index | Delete corpus store and re-ingest from Rules source |
