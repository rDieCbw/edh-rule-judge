# Flow 01 — System overview

Browser-local AI versus FastAPI data gateway. Per-symbol details: [`../frontend/INDEX.md`](../frontend/INDEX.md), [`../backend/INDEX.md`](../backend/INDEX.md).

```mermaid
flowchart TB
  subgraph browser [Browser_LocalAI]
    UI[AngularChatUI]
    ORCH[AgentOrchestrator]
    INTENT[IntentRouter_LLM]
    RUNTIME[LocalAiRuntime_WebLLM]
    MM[ModelManager]
    RAG[LocalRagEngine]
    EMB[EmbeddingEngine]
    MCPC[McpClient]
    REG[ToolRegistry]
    UI --> ORCH
    ORCH --> INTENT
    ORCH --> RUNTIME
    ORCH --> RAG
    ORCH --> MCPC
    INTENT --> RUNTIME
    RUNTIME --> MM
    RAG --> EMB
    MCPC --> REG
  end

  subgraph gateway [FastAPI_DataGateway]
    REST[REST_Routers]
    MCPS[MCP_Server]
    SCRY[Scryfall]
    SB[Spellbook]
    CR[ComprehensiveRules]
    MCPS --> SCRY
    MCPS --> SB
    MCPS --> CR
    REST --> SCRY
    REST --> SB
    REST --> CR
  end

  subgraph localStore [ClientPersistence]
    IDB[(IndexedDB)]
    CACHE[(CacheAPI_OPFS)]
  end

  MCPC -->|"tool params only"| MCPS
  RAG --> IDB
  ORCH --> IDB
  MM --> CACHE
  SCRY --> Ext1[ScryfallAPI]
  SB --> Ext2[SpellbookAPI]
```

## Boundaries

| Zone | Responsibilities |
|------|------------------|
| Browser | Classify (LLM JSON), RAG, generate, tool orchestration, Flow Trace, chat UI |
| Gateway | REST + MCP; Scryfall / Spellbook / CR data — **no** LLM inference |
| External | Upstream APIs; model weight CDNs (download only) |
