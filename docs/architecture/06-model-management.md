# 06 — Model management strategy

## Goals

- Run chat and embedding models **entirely in the browser**
- Allow downloading weights once; reuse across sessions
- Never fall back to cloud LLM or hosted embedding APIs
- Keep backend free of AI dependencies

## Runtimes

| Role | Library | Notes |
|------|---------|--------|
| Chat LLM | WebLLM | Primary Local AI Runtime; WebGPU preferred |
| Embeddings / optional rerank | Transformers.js + ONNX Runtime Web | Feeds Local RAG Engine |

Exact model IDs are chosen at the Model Manager implementation stage; this doc fixes the lifecycle and constraints.

## Lifecycle

```mermaid
stateDiagram-v2
  [*] --> Cataloged
  Cataloged --> CheckingStorage
  CheckingStorage --> Ready: weights present and version match
  CheckingStorage --> Downloading: missing or stale
  Downloading --> Verifying
  Verifying --> Ready: ok
  Verifying --> Failed: integrity or quota error
  Ready --> Evicting: user clear or version bump
  Evicting --> Cataloged
  Failed --> Downloading: retry
```

### Steps

1. **Catalog** — Model Manager exposes a static list: `modelId`, kind, approx size, min device hints, license URL.
2. **Resolve** — On app boot, compare catalog versions with `magic-ai-models` metadata and Cache/OPFS.
3. **Download** — Fetch weights from the model provider CDN through the browser; show progress in Angular UI.
4. **Activate** — Local AI Runtime / Embedding Engine load handles from Model Manager.
5. **Evict / update** — On corpus or model version bump, delete old weights and re-download; RAG re-embeds if embedding model changes.

## Versioning rules

- Chat model change → no mandatory RAG rebuild
- Embedding model change → **invalidate** `magic-ai-rag` vectors for affected corpora and re-index locally
- Application ships a `requiredModels` policy for the rules chatbot (one chat + one embedding); chat disabled until both Ready

## Device and performance

- Prefer WebGPU; if unavailable, document degraded WebLLM paths or block with a clear UI message (no cloud substitute)
- Large downloads are expected; pause/resume depends on underlying library support
- Concurrent chat generation and embedding should be queued by Orchestrator/Model Manager to avoid device thrash

## Security and compliance

- Only allowlisted `modelId`s from the catalog (no arbitrary URL loads in v1)
- Weights are untrusted binaries from CDNs: rely on library checksums where available; record version in IndexedDB
- No telemetry of prompts to model hosts beyond what the weight CDN requires for GET downloads

## Explicit non-goals

- Server-side vLLM / Ollama / OpenAI proxy
- Shipping giant weights inside the Angular Docker image as the primary distribution (optional small fixtures for tests only)
- Sharing one embedding index across users via the backend
