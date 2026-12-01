# Flow 03 — LLM classify

No keyword/regex routing. Classification is a single structured WebLLM call.
Tools are **not** chosen here — the answer path receives the full security-allowlisted registry.

```mermaid
flowchart TD
  start[classify input] --> ready{runtime.isReady}
  ready -->|no| fallback[safeClassifyFallback]
  ready -->|yes| prompt[buildClassifyPrompt + classifyJsonSchema]
  prompt --> gen[runtime.generate json_object]
  gen --> parse[parseClassifyResult]
  parse -->|ok| filter[Intersect corpusId with inventory]
  filter --> intent[toIntentResult]
  parse -->|fail| retry{attempt less than 2}
  retry -->|yes| gen
  retry -->|no| fallback
  fallback --> intent
  intent --> out[IntentResult]
```

## `IntentResult` fields

| Field | Meaning |
|-------|---------|
| `language` | ISO code + Intl display name + confidence |
| `domain` | `judge` \| `out_of_scope` |
| `corpusId` | `comprehensive_rules` or null |
| `needsClarify` / `questions` / `assumptions` | English-canonical; localized later |
| `usedFallback` | True after parse failures |

`assumptions` from classify are **hypotheses only**. They may be wrong about keyword identity (e.g. inventing *haste* for *iniciativa*). After glossary research, the orchestrator runs `reconcileAssumptionsWithGroundedKeywords` (see flow 09 ambiguity) before `Known assumptions` enters the system prompt — GameState / trail remain the mechanical SoT.

Sources: [`intent-router.service.ts`](../../frontend/app/core/ai/intent-router.service.ts.md), [`classify-schema.ts`](../../frontend/app/core/judge/classify-schema.ts.md), [`ambiguity.ts`](../../frontend/app/core/judge/ambiguity.ts.md).

## Flow Trace

The orchestrator opens the `intent` span **before** `classify()` and closes it after, so `latencyMs` measures the LLM classify call. `language` is a post-classify annotation (`detail.source: 'post_classify'`). Happy-path `ambiguity` runs later (`source: 'llm_vs_plan'`) after research + interpretation plan.
