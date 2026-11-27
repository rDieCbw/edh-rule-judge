# 03 — Data flows

Detailed Mermaid sequences also live under [`docs/reference/flows/`](../reference/flows/).

## Architecture diagram

```mermaid
flowchart TB
  subgraph browser [Browser - Local AI]
    UI[Angular Application]
    ORCH[Agent Orchestrator]
    INTENT[Intent Router LLM]
    RUNTIME[Local AI Runtime]
    MM[Model Manager]
    RAG[Local RAG Engine]
    EMB[Embedding Engine]
    MCPC[MCP Client]
    TOOLS[Tool Registry]
    UI --> ORCH
    ORCH --> INTENT
    ORCH --> RUNTIME
    ORCH --> RAG
    ORCH --> MCPC
    INTENT --> RUNTIME
    RUNTIME --> MM
    RAG --> EMB
    MCPC --> TOOLS
  end

  subgraph gateway [FastAPI Data Gateway]
    REST[REST Routers]
    MCPS[MCP Server]
    SCRY[Scryfall Integration]
    SB[Spellbook Integration]
    CR[Comprehensive Rules]
    MCPS --> SCRY
    MCPS --> SB
    MCPS --> CR
    REST --> SCRY
    REST --> SB
    REST --> CR
  end

  subgraph localStore [Client Persistence]
    IDB[(IndexedDB)]
    CACHE[(Cache API / OPFS)]
  end

  MCPC -->|"structured tool params only"| MCPS
  RAG --> IDB
  MM --> CACHE
  ORCH --> IDB
  EMB --> IDB
  SCRY --> Ext1[Scryfall API]
  SB --> Ext2[Spellbook API]
```

### Process boundary

| Zone | Contents |
|------|----------|
| Browser | UI, Orchestrator, LLM Intent classify, Runtime, Model Manager, RAG, Embeddings, MCP Client, Tool Registry, IndexedDB, model caches, Rules index |
| Server | FastAPI, REST, MCP Server, Scryfall/Spellbook/CR clients |
| External | Scryfall API, Commander Spellbook API, model weight CDNs (download only) |

---

## Sequence: rules question

Example: *"O cara deu Path to Exile no meu bicho. Em resposta eu dei Ephemerate nele."*

```mermaid
sequenceDiagram
  participant User
  participant UI as Angular Application
  participant Orch as Agent Orchestrator
  participant Disc as Tool Discovery
  participant Intent as Intent Router
  participant Runtime as Local AI Runtime
  participant RAG as Local RAG Engine
  participant Emb as Embedding Engine
  participant Tools as Tool Registry
  participant McpC as MCP Client
  participant McpS as MCP Server
  participant Scry as Scryfall Integration
  participant IDB as IndexedDB

  User->>UI: Ask rules question
  UI->>Orch: submitTurn(message)
  Orch->>Disc: ensureRemoteTools
  Disc-->>Orch: registry inventory
  Orch->>Intent: classify(message, corpora)
  Intent->>Runtime: generate JSON classify
  Runtime-->>Intent: domain language corpus clarify
  Intent-->>Orch: IntentResult
  Orch->>RAG: retrieve(query)
  RAG->>Emb: embed(query)
  Emb-->>RAG: queryVector
  RAG->>IDB: hybrid search
  IDB-->>RAG: passages
  RAG-->>Orch: rankedPassages
  Orch->>Runtime: entity_extract researchCalls
  Orch->>Tools: execute research subset then selective answer tools
  Tools-->>Orch: glossary / cards / catalog
  Orch->>Runtime: generate with selective tools
  Runtime-->>Orch: toolCall get_card_by_name
  Orch->>McpC: callTool
  McpC->>McpS: tools/call
  McpS->>Scry: named card
  Scry-->>McpS: Card JSON
  McpS-->>McpC: tool result
  McpC-->>Orch: card payload
  Orch->>Runtime: generateAnswer
  Runtime-->>Orch: streamed tokens
  Orch->>Runtime: citations JSON extract
  Runtime-->>Orch: citations[]
  Orch->>UI: stream + Flow Trace
  Orch->>IDB: persistTurn
  UI-->>User: Answer in user language
```

### What crosses the network

| Direction | Payload | Must not include |
|-----------|---------|------------------|
| Browser → Gateway | Tool name + typed args | Full chat history, system prompt, embeddings, retrieved chunks |
| Gateway → Browser | Normalized JSON | Model weights, AI decisions |
| Browser → Model CDN | Weight download requests | Conversation content |
| Gateway → Scryfall/Spellbook | Upstream API params | User identity / chat |

---

## Secondary flows

### Cold start (models + Rules index)

1. Model Manager ensures chat + embedding models (Cache/OPFS).
2. Local RAG Engine ensures Comprehensive Rules index (chunk → embed → IndexedDB).
3. Orchestrator accepts turns when Runtime is ready.

### Classify early exits

- `clarify` / `needsClarify` → localize clarifying questions into the user language.
- `out_of_scope` → localize refusal into the user language.
- No keyword lists or regex domain routing.

### Direct REST (non-agent)

Angular may call REST via `/api` for health and non-chat UIs. Agent data access prefers MCP so the Tool Registry remains the LLM tool surface.
