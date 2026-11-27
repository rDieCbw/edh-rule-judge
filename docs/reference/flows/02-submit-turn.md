# Flow 02 — `submitTurn`

Primary path in [`AgentOrchestratorService.submitTurn`](../../frontend/app/core/ai/agent-orchestrator.service.ts.md).

```mermaid
sequenceDiagram
  participant UI as ChatPage
  participant Orch as AgentOrchestrator
  participant Disc as ToolDiscovery
  participant Reg as ToolRegistry
  participant Intent as IntentRouter
  participant Runtime as LocalAiRuntime
  participant Rag as LocalRagEngine
  participant Exec as ToolExecutor
  participant DB as IndexedDB

  UI->>Orch: submitTurn(message)
  Orch-->>UI: trace input
  Orch->>Disc: ensureRemoteTools
  Disc->>Reg: syncFromMcp
  Orch-->>UI: trace mcp_sync
  Orch->>Intent: classify(message, tools, corpora)
  Intent->>Runtime: generate JSON schema classify
  Runtime-->>Intent: IntentResult
  Orch-->>UI: traces intent (timed) then language ambiguity
  alt needsClarify or out_of_scope
    Orch->>Runtime: localizeOrFallback
    Runtime-->>Orch: localized text
    Orch-->>UI: token + answer + done
  else answer path
    Orch->>Runtime: entity_extract JSON
    Orch-->>UI: trace entity_extract
    loop researchCalls
      Orch->>Exec: execute research tool
      Orch-->>UI: tool_call stage research
    end
    opt corpus comprehensive_rules
      Orch->>Rag: retrieve(text + englishCanonicals + ruleIds)
      Rag-->>Orch: passages
      Orch-->>UI: traces rag_status rag_retrieve
      Orch->>Orch: graph_expand + auditor loop
      Orch-->>UI: traces graph_expand auditor
    end
    loop tool rounds
      Orch->>Runtime: generate(messages, selective tools)
      alt tool_call
        Orch->>Exec: execute(name, args)
        Exec-->>Orch: structuredContent
        Orch-->>UI: tool_start tool_end tool_call span
      else text
        Orch-->>UI: tokens
      end
    end
    Orch->>Runtime: extractCitationsViaLlm
    Runtime-->>Orch: citations[]
    Orch->>DB: putTurn(+citations, trace)
    Orch-->>UI: answer span trace_done done
  end
```

## Span order (happy path)

`input` → `mcp_sync` → `intent` → `language` → `ambiguity` → `entity_extract` → research `tool_call`* → (`rag_status` / `rag_retrieve`) → (`graph_expand` / `auditor`)* → `system_prompt` → `llm_decision_reasoning` / `tool_call`* → `llm_generate_answer` (stream + citations) → `trace_done` → `done`

## Timings + UI

- **Every** pipeline stage emits `status: 'running'` as soon as the stage starts (`begin` helper), then upserts the same `id` to `completed` on success or failure. Live UI upserts by id — spans appear when work starts, not when it ends. Running spans show a **live elapsed counter** (not `…`).
- User-visible answer uses span `llm_generate_answer` (`stream: true`, never dump non-stream `tokenText`). Span starts when the answer generate starts; tokens go to the UI as they arrive; when the stream ends the span completes with real `latencyMs`. `finish()` enriches the same span with citations/answer body (does not reset timing).
- `llm_decision_reasoning` (`stream: false`, `purpose: need_more_data`) is the round where the model decides whether more tool data is needed (WebLLM `tool_calls`). It does **not** stream answer text.
- `intent` wraps the classify LLM call; `language` / `ambiguity` are post-classify annotations (`detail.source: 'post_classify'`).
- Assistant bubble order: **Data flow (expanded by default; span JSON collapsed, full values, one Copy per span object)** → Thinking (auto-opens while streaming into it; user can collapse anytime; header spinner while thinking streams) → Answer → citations → cards. Tool chips are **not** separate UI — `tool_call` rows show `tool_call · {name}` + ok/fail in the panel.
- While streaming with no Thinking/Answer text yet, the bubble shows a stage wait label from the live trace: Understanding the user input → Gathering information → Searching the library (`llm_decision_reasoning`) → Writing the answer.
- No separate phase pill under the thread; progress is the live Data flow panel.
