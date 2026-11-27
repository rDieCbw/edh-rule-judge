# Flow 04 — RAG retrieve

```mermaid
flowchart LR
  q[RagQuery text topK optional ruleIds] --> eng[LocalRagEngine.retrieve]
  eng --> emb[EmbeddingEngine.embed]
  eng --> hybrid[hybridRetrieve]
  hybrid --> vec[vectorTopK]
  hybrid --> lex[LexicalIndex.search]
  lex --> tok[tokenize Unicode letters and numbers]
  lex --> boost[ruleRef boost exact or child prefix]
  vec --> rrf[reciprocalRankFusion]
  boost --> rrf
  rrf --> passages[RagPassage list]
```

## Notes

- Tokenizer: `[\p{L}\p{N}]+` — no Latin-only charset, no query regex for rule ids.
- Orchestrator retrieve passes **text** (user message + glossary `englishCanonical`s) and **ruleIds** from glossary `locales.*.rule_id`.
- Lexical boost: exact `ruleRef` match **or** child (`702` → `702.7`; `702.7` → `702.7b`).
- After retrieve, [`09-graph-auditor.md`](./09-graph-auditor.md) expands the CR graph from those seeds.
- Corpus today: `comprehensive_rules` only.

Sources: [`lexical-search.ts`](../../frontend/app/core/rag/lexical-search.ts.md), [`hybrid-retrieve.ts`](../../frontend/app/core/rag/hybrid-retrieve.ts.md), [`local-rag-engine.service.ts`](../../frontend/app/core/rag/local-rag-engine.service.ts.md).
