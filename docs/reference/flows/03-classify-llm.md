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

Sources: [`intent-router.service.ts`](../../frontend/app/core/ai/intent-router.service.ts.md), [`classify-schema.ts`](../../frontend/app/core/judge/classify-schema.ts.md).

## Flow Trace

The orchestrator opens the `intent` span **before** `classify()` and closes it after, so `latencyMs` measures the LLM classify call. `language` and `ambiguity` spans are emitted immediately afterward as annotations (`detail.source: 'post_classify'`).
