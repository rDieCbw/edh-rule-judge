# Flow 04 — RAG retrieve

```mermaid
flowchart LR
  q[RagQuery text topK ruleIds] --> eng[LocalRagEngine.retrieve]
  eng --> emb[EmbeddingEngine.embed]
  eng --> hybrid[hybridRetrieve]
  hybrid --> vec[vectorTopK]
  hybrid --> lex[LexicalIndex.search]
  lex --> tok[tokenize Unicode letters and numbers]
  lex --> boost[exact ruleRef boost from ruleIds]
  vec --> rrf[reciprocalRankFusion]
  boost --> rrf
  rrf --> passages[RagPassage list]
```

## Notes

- Tokenizer: `[\p{L}\p{N}]+` — no Latin-only charset, no query regex for rule ids.
- Exact rule boost uses **`ruleIds` from LLM classify**, not pattern extraction from the user string.
- Corpus today: `comprehensive_rules` only.

Sources: [`lexical-search.ts`](../../frontend/app/core/rag/lexical-search.ts.md), [`hybrid-retrieve.ts`](../../frontend/app/core/rag/hybrid-retrieve.ts.md), [`local-rag-engine.service.ts`](../../frontend/app/core/rag/local-rag-engine.service.ts.md).
