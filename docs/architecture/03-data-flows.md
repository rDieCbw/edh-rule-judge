# 03 — Data flows

## Architecture diagram

```mermaid
flowchart TB
  subgraph browser [Browser - Local AI]
    UI[Angular Application]
    ORCH[Agent Orchestrator]
    INTENT[Intent Router]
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
    RUNTIME --> MM
    RAG --> EMB
    MCPC --> TOOLS
  end

  subgraph gateway [FastAPI Data Gateway]
    REST[REST Routers]
    MCPS[MCP Server]
    SCRY[Scryfall Integration]
    SB[Spellbook Integration]
    MCPS --> SCRY
    MCPS --> SB
    REST --> SCRY
    REST --> SB
  end

  subgraph localStore [Client Persistence]
    IDB[(IndexedDB)]
    CACHE[(Cache API / OPFS)]
    RULES[Comprehensive Rules KB]
  end

  MCPC -->|"structured tool params only"| MCPS
  RAG --> RULES
  MM --> CACHE
  ORCH --> IDB
  EMB --> IDB
  SCRY --> Ext1[Scryfall API]
  SB --> Ext2[Spellbook API]
```

### Process boundary

| Zone | Contents |
|------|----------|
| Browser | UI, Orchestrator, Intent, Runtime, Model Manager, RAG, Embeddings, MCP Client, Tool Registry, IndexedDB, model caches, Rules KB index |
| Server | FastAPI, REST, MCP Server, Scryfall/Spellbook clients, optional HTTP cache |
| External | Scryfall API, Commander Spellbook API, model weight CDNs (download only) |

---

## Sequence: rules question

Example user question: *"If I cast Path to Exile targeting a creature, does its controller get a land if the creature is a token?"*

```mermaid
sequenceDiagram
  participant User
  participant UI as Angular Application
  participant Orch as Agent Orchestrator
  participant Intent as Intent Router
  participant RAG as Local RAG Engine
  participant Emb as Embedding Engine
  participant Runtime as Local AI Runtime
  participant Tools as Tool Registry
  participant McpC as MCP Client
  participant McpS as MCP Server
  participant Scry as Scryfall Integration
  participant IDB as IndexedDB

  User->>UI: Ask rules question
  UI->>Orch: submitTurn(message)
  Orch->>Intent: classify(message)
  Intent-->>Orch: intent=rules, toolAllowlist, corpus=rules
  Orch->>RAG: retrieve(query, corpus=rules, k)
  RAG->>Emb: embed(query)
  Emb-->>RAG: queryVector
  RAG->>IDB: vectorSearch
  IDB-->>RAG: passages
  RAG-->>Orch: rankedPassages
  Orch->>Tools: resolveTools(allowlist)
  Tools-->>Orch: card_named, rulings_by_card
  Orch->>Runtime: planToolCalls(message, passages, tools)
  Runtime-->>Orch: toolCall card_named(name)
  Orch->>McpC: callTool(card_named, args)
  McpC->>McpS: tools/call
  McpS->>Scry: named card
  Scry-->>McpS: Card JSON
  McpS-->>McpC: tool result
  McpC-->>Orch: card payload
  Note over Orch,Runtime: Optional further tools (rulings) with card id only
  Orch->>Runtime: generateAnswer(message, passages, toolResults)
  Runtime-->>Orch: streamed tokens
  Orch->>UI: stream assistant message
  Orch->>IDB: persistTurn(local only)
  UI-->>User: Answer
```

### What crosses the network

| Direction | Payload | Must not include |
|-----------|---------|------------------|
| Browser → Gateway | Tool name + typed args (`name`, `card_id`, `q`, …) | Full chat history, system prompt, embeddings, retrieved chunks |
| Gateway → Browser | Normalized JSON (card, rulings, list pages) | Model weights, AI decisions |
| Browser → Model CDN | Weight download requests | Conversation content |
| Gateway → Scryfall/Spellbook | Upstream API params | User identity / chat |

---

## Secondary flows

### Cold start (models + Rules index)

1. Model Manager checks Cache/OPFS for chat + embedding models.
2. Missing models download; progress shown in UI.
3. Local RAG Engine checks IndexedDB for Rules index version.
4. If missing/stale, ingest Comprehensive Rules KB → chunk → embed → store vectors locally.
5. Orchestrator enables chat when Runtime + required RAG corpus are ready.

### Direct REST (non-agent)

Angular may still call existing REST endpoints (e.g. health, hello, future non-chat UIs) via the `/api` proxy. Agent-driven data access prefers MCP so the Tool Registry stays the single description surface for the LLM.
