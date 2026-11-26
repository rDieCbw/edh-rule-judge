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
  Orch-->>UI: traces language ambiguity intent source_plan
  alt clarify or out_of_scope
    Orch->>Runtime: localizeOrFallback
    Runtime-->>Orch: localized text
    Orch-->>UI: token + answer + done
  else answer path
    opt corpus comprehensive_rules
      Orch->>Rag: retrieve(text, ruleIds)
      Rag-->>Orch: passages
      Orch-->>UI: traces rag_status rag_retrieve
    end
    loop tool rounds
      Orch->>Runtime: generate(messages, tools)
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

`input` → `mcp_sync` → `language` → `ambiguity` → `intent` → `source_plan` → (`rag_status` / `rag_retrieve`) → `system_prompt` → `llm_generate` / `tool_call`* → `answer` → `trace_done` → `done`
