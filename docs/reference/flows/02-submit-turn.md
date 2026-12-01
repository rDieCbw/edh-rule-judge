# Flow 02 — submitTurn

```mermaid
sequenceDiagram
  participant UI
  participant Orch as AgentOrchestrator
  participant Runtime as LocalAiRuntime
  participant Exec as ToolExecutor
  participant DB as IndexedDB
  UI->>Orch: submitTurn(conversationId, message)
  Orch->>DB: ensure conversation
  Orch-->>UI: status classifying + input span
  Orch->>Orch: mcp_sync
  Orch->>Runtime: classify intent
  Orch-->>UI: intent language spans
  alt out_of_scope
    Orch->>Runtime: localize out-of-scope
    Orch-->>UI: answer + done
  else judge
    Orch->>Runtime: entity_extract
    loop research tools
      Orch->>Exec: execute
      Exec-->>Orch: structuredContent
      Orch-->>UI: tool_call span
    end
    opt RAG ready
      Orch->>Orch: rag_retrieve graph_expand auditor
    end
    Orch->>Runtime: ambiguity vs plan
    alt ambiguity needsClarify
      Orch->>Runtime: localize clarify
      Orch-->>UI: answer + done
    else generate
      loop tool rounds when auditor not complete
        Orch->>Runtime: generate(messages, selective tools) stream false
        alt tool_call
          Orch->>Exec: execute(name, args)
          Exec-->>Orch: structuredContent
          Orch-->>UI: tool_start tool_end tool_call span
        else text
          Orch-->>UI: tokens
        end
      end
      alt engineAnswered
        Orch-->>UI: deterministic chronology Markdown tokens first
        Orch->>Runtime: optional enrich stream true prose maxTokens 256
        Orch-->>UI: enrichment token deltas appended
        Orch->>Orch: integrity check compose chronology plus gloss
      else non-engine
        Orch->>Runtime: llm_generate_answer stream true Markdown maxTokens 256
        Orch-->>UI: Answer token deltas (not Thinking)
        Orch->>Orch: markdownToJudgePayload validate citations enforce verdict
      end
      Orch->>Orch: renderJudgeAnswerMarkdown canonical
      Orch->>DB: putTurn(+citations, trace, processingResult)
      Orch-->>UI: answer span trace_done done.finalText
    end
  end
```

## Span order (happy path)

`input` → `mcp_sync` → `intent` (`questionKind`) → `language` → `entity_extract` → research `tool_call`* → (`rag_status` / `rag_retrieve`) → (`graph_expand` full follow-policy closure / `auditor` semantic)* → `ambiguity` (`source: llm_vs_plan`) → `system_prompt` (prompt token budget only) → (`llm_decision_reasoning` only if auditor not complete) / `tool_call`* → `llm_generate_answer` (engine: deterministic chronology first + optional JSON enrich ≤256 tokens; else Markdown stream ≤256, no reasoning preamble; `detail.processingResult` / `finalAnswerSource`) → `trace_done` → `done` (`finalText`)

Note: expand is **not** a Forge-style rules interpreter — it only ensures the LLM receives the full reachable CR closure.

## Timings + UI

- **Every** pipeline stage emits `status: 'running'` as soon as the stage starts (`begin` helper), then upserts the same `id` to `completed` on success or failure. Live UI upserts by id — spans appear when work starts, not when it ends. Running spans show a **live elapsed counter** (not `…`). The Data flow header wall-clock total also ticks in real time while the assistant turn is streaming (`live` from `streaming`), including gaps between spans — same accent styling as running span timers; freezes to final wall-clock when the turn ends.
- When `engineAnswered`: hold deterministic chronology in memory (SoT / fallback) — **do not** dump it as live tokens at span start. Stream enrich (`stream: true`, `maxTokens: 768`): think-tags → Thinking, prose after `</think>` → Answer. On successful enrich, persist streamed raw and **omit** `done.finalText` so the live bubble is not re-patched. Gloss-empty / integrity fail → think prefix + chronology via `done.finalText` (`deterministic_fallback`). Spans emit `explanationRegime` + `resolutionStatus`. Chronology title is bold under `## Answer` when chronology Markdown is used.
- Non-engine: `llm_generate_answer` streams Markdown (`maxTokens: 256`). While streaming without `<think>` tags, the UI shows the buffer in **Answer** (not Thinking). `finishReason=length` with usable Answer → `generation_truncated`; empty → `prompt_generation_budget`. At most **one** Answer span per exit.
- `processingResult` on the span / StoredTurn: `resolution`, `generation`, `explanation` (incl. `integrityOk`), `output.finalAnswerSource`.
- `llm_decision_reasoning` (`stream: false`, `purpose: need_more_data`, ~200 token cap) runs only when auditor coverage is not `complete` **and** the engine did not already answer. When `complete` or `engineAnswered`, the turn goes straight to `llm_generate_answer`.
- `intent` wraps the classify LLM call; `language` is a post-classify annotation (`detail.source: 'post_classify'`). `ambiguity` runs **after** interpretation plan vs the user message (`detail.source: 'llm_vs_plan'`); classify `needsClarify` is not the happy-path ambiguity driver.
- Assistant bubble order: **Data flow (expanded by default; span JSON collapsed, full values, one Copy per span object)** → Thinking (legacy only if model emits think tags) → Answer → citations → cards. Tool chips are **not** separate UI — `tool_call` rows show `tool_call · {name}` + ok/fail in the panel.
- While waiting with no Answer text yet, the bubble shows a stage wait label from the live trace: Understanding the user input → Gathering information → Searching the library (`llm_decision_reasoning`) → Writing the answer… (`llm_generate_answer`).
- No separate phase pill under the thread; progress is the live Data flow panel.
