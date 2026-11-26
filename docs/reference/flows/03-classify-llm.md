# Flow 03 — LLM classify

No keyword/regex routing. Classification is a single structured WebLLM call.

```mermaid
flowchart TD
  start[classify input] --> ready{runtime.isReady}
  ready -->|no| fallback[safeClassifyFallback]
  ready -->|yes| prompt[buildClassifyPrompt + classifyJsonSchema]
  prompt --> gen[runtime.generate json_object]
  gen --> parse[parseClassifyResult]
  parse -->|ok| filter[Intersect tools and corpora with inventory]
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
| `domain` | rules / deckbuilding / synergy / combo / clarify / out_of_scope |
| `toolAllowlist` | Subset of live registry names |
| `corpusId` | `comprehensive_rules` or null |
| `needsClarify` / `questions` / `assumptions` | English-canonical; localized later |
| `ruleIds` | Passed to RAG lexical boost |
| `includeSpellbook` | Judge prompt flag |
| `usedFallback` | True after parse failures |

Sources: [`intent-router.service.ts`](../../frontend/app/core/ai/intent-router.service.ts.md), [`classify-schema.ts`](../../frontend/app/core/judge/classify-schema.ts.md).
