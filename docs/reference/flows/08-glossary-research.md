# Flow 08 — Glossary + pre-RAG research (dynamic)

## Glossary flat-file SoT

Backend file: `backend/app/data/glossary/keywords.json`.

```mermaid
flowchart TD
  q[lookup_glossary term] --> file[Load flat JSON]
  file --> hit{Match alias or locale term?}
  hit -->|yes| ret[Return entry + englishCanonical]
  hit -->|no| online[Fetch Wizards glossary HTML]
  online --> persist[Upsert entry into JSON]
  persist --> ret
```

MCP tools: `lookup_glossary`, `get_catalog` (Scryfall catalogs).

## Pre-RAG research (glossary before cards)

Planning is dynamic from LLM buckets — no frontend keyword/card string lists.

```mermaid
flowchart TD
  classify[classify judge] --> extract[entity_extract LLM]
  extract --> plan[planResearchCalls lookup_glossary for all candidate terms]
  plan --> gloss[Execute glossary phase]
  gloss --> miss{cardName and glossary found?}
  miss -->|yes| skip[Skip card tool]
  miss -->|no| card[get_card_by_name fuzzy any language]
  skip --> enrich[Research context]
  card --> enrich
  enrich --> ground[englishCanonical + locales.rule_id]
  ground --> rag[rag_retrieve text and ruleIds]
  rag --> answer[generate selective tools]
```

Rules:

- Candidate terms = `keywordPhrases` ∪ `abilityPhrases` ∪ `cardNames` from the LLM.
- Always run `lookup_glossary` first for each candidate.
- Run `get_card_by_name` only when the term was a `cardName` and glossary returned `found: false` (localized names OK).
- Glossary hits ground RAG: append `englishCanonical` to retrieve text; pass `locales.*.rule_id` as `ruleIds` (lexical boost, including child refs).
- Answer-phase tools: `get_card_by_name` is included only when `cardNamesForLookup` is non-empty (intentional — not a regression).

Sources: glossary service, `planResearchCalls`, `EntityExtractService`, `AgentOrchestratorService`.
