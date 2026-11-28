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
  Orch-->>UI: traces intent (timed) then language
  alt out_of_scope
    Orch->>Runtime: localizeOrFallback
    Runtime-->>Orch: localized text
    Orch-->>UI: token + answer + done
  else answer path
    Orch->>Runtime: entity_extract JSON
    Orch-->>UI: trace entity_extract
    alt entity needsClarify
      Orch->>Runtime: localize clarify
      Orch-->>UI: answer + done
    else research + RAG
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
        Orch->>Runtime: interpretation plan JSON optional
        Orch->>Runtime: ambiguity vs plan JSON
        Orch-->>UI: trace ambiguity source llm_vs_plan
      end
      alt ambiguity needsClarify
        Orch->>Runtime: localize clarify
        Orch-->>UI: answer + done
      else generate
        loop tool rounds when auditor not complete
          Orch->>Runtime: generate(messages, selective tools)
          alt tool_call
            Orch->>Exec: execute(name, args)
            Exec-->>Orch: structuredContent
            Orch-->>UI: tool_start tool_end tool_call span
          else text
            Orch-->>UI: tokens
          end
        end
        Orch->>Runtime: llm_generate_answer JSON stream false
        Orch->>Orch: validate citations by field + optional JSON retry
        opt citationWarning persists
          Orch->>Orch: degrade verdict Conditional + missingInfo
        end
        Orch->>Orch: renderJudgeAnswerMarkdown
        Orch->>DB: putTurn(+citations, trace)
        Orch-->>UI: answer span trace_done done
      end
    end
  end
```

## Span order (happy path)

`input` → `mcp_sync` → `intent` (`questionKind`) → `language` → `entity_extract` → research `tool_call`* → (`rag_status` / `rag_retrieve`) → (`graph_expand` full follow-policy closure / `auditor` semantic)* → `ambiguity` (`source: llm_vs_plan`) → `system_prompt` (prompt token budget only) → (`llm_decision_reasoning` only if auditor not complete) / `tool_call`* → `llm_generate_answer` (structured JSON → validate vs `coverageRegime` → render Markdown; `detail.regime`; `detail.coverageCause`; `detail.insufficientReason`; `detail.questionKind`; `detail.scope`) → `trace_done` → `done`

Note: expand is **not** a Forge-style rules interpreter — it only ensures the LLM receives the full reachable CR closure.

## Timings + UI

- **Every** pipeline stage emits `status: 'running'` as soon as the stage starts (`begin` helper), then upserts the same `id` to `completed` on success or failure. Live UI upserts by id — spans appear when work starts, not when it ends. Running spans show a **live elapsed counter** (not `…`). The Data flow header wall-clock total also ticks in real time while the assistant turn is streaming (`live` from `streaming`), including gaps between spans — same accent styling as running span timers; freezes to final wall-clock when the turn ends.
- User-visible answer uses span `llm_generate_answer` (`stream: false`, `responseFormat: json_object`). After parse/validate, the orchestrator yields the rendered Markdown once. `detail` includes `verdict`, `answerSource: 'structured_json'`, `degraded`, `citationWarning`. `finish()` enriches the same span (does not reset timing).
- `llm_decision_reasoning` (`stream: false`, `purpose: need_more_data`, ~200 token cap) runs only when auditor coverage is not `complete`. When `complete`, the turn goes straight to `llm_generate_answer`.
- `intent` wraps the classify LLM call; `language` is a post-classify annotation (`detail.source: 'post_classify'`). `ambiguity` runs **after** interpretation plan vs the user message (`detail.source: 'llm_vs_plan'`); classify `needsClarify` is not the happy-path ambiguity driver.
- Assistant bubble order: **Data flow (expanded by default; span JSON collapsed, full values, one Copy per span object)** → Thinking → Answer (from rendered Markdown sections) → citations → cards. Tool chips are **not** separate UI — `tool_call` rows show `tool_call · {name}` + ok/fail in the panel.
- While waiting with no Answer text yet, the bubble shows a stage wait label from the live trace: Understanding the user input → Gathering information → Searching the library (`llm_decision_reasoning`) → Writing the answer.
- No separate phase pill under the thread; progress is the live Data flow panel.
