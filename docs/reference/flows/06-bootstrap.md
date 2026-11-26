# Flow 06 — App bootstrap

```mermaid
flowchart TD
  start[AppBootstrapService.start] --> mm[ModelManager.ensureReady chat + embedding]
  mm --> runtime[AIRuntime.initialize WebLLM]
  mm --> emb[EmbeddingEngine ready]
  runtime --> rag[LocalRagEngine.ensureIndex]
  emb --> rag
  rag --> chunk[rules chunker]
  chunk --> embed[embed chunks]
  embed --> idb[IndexedDB vectors + meta]
  idb --> ready[isReady true]
  ready --> ui[Chat enabled]
```

Cold start must finish before `submitTurn` succeeds (`runtime_not_ready` otherwise).

Sources: [`app-bootstrap.service.ts`](../../frontend/app/core/bootstrap/app-bootstrap.service.ts.md), [`model-manager.service.ts`](../../frontend/app/core/ai/model-manager.service.ts.md).
