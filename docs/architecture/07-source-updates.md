# 07 — Source update strategy

Three independent update channels: Scryfall data, Commander Spellbook data, and the Comprehensive Rules knowledge base.

## Scryfall (live via gateway)

| Aspect | Strategy |
|--------|----------|
| Source of truth | Scryfall API through existing FastAPI routes / future MCP tools |
| Freshness | On-demand per tool call; optional gateway HTTP cache with TTL |
| Client cache | Orchestrator may keep short-lived in-memory results for a turn only |
| Schema | Existing Pydantic models; additive fields ignored (`extra="ignore"`) |
| Breaking upstream | Adjust gateway schemas/services only; AI stack unchanged |

No bulk card dump is required for the rules chatbot. Deckbuilding domains may later add bulk ingest **on the client** if needed; the server still must not build vector indexes.

## Commander Spellbook (live via gateway)

| Aspect | Strategy |
|--------|----------|
| Source of truth | `backend.commanderspellbook.com` via existing services |
| Freshness | On-demand; optional gateway cache |
| Domains | Primary consumers: future `combo` / `synergy` intents |
| Bracket / find-my-combos | Remote Spellbook algorithms exposed as tools — not local ML |

## Comprehensive Rules Knowledge Base (client corpus)

| Aspect | Strategy |
|--------|----------|
| Source of truth | Versioned Comprehensive Rules text packaged for the client (asset or fetch of a **static rules file**, not an AI API) |
| Versioning | Semantic/content version string stored with the RAG index |
| Detect update | Compare packaged `corpusVersion` to IndexedDB `corpora` record |
| Apply update | Re-chunk → re-embed with current Embedding Engine → replace vectors atomically |
| Server role | May host or proxy the **static rules document** as a plain file download; must not embed or search it server-side |

### Ingest pipeline (client-only)

1. Load rules text for version `V`.
2. Segment by rule number / section headings into stable chunk ids.
3. Embed chunks with Embedding Engine.
4. Write `chunks` + `vectors` under `corpusId=comprehensive_rules`, `corpusVersion=V`.
5. Mark previous version deleted after successful swap.

## Gateway cache policy (future hardening)

When implemented (roadmap item, not this documentation stage):

- Cache key: method + path + sorted query + body hash for small POSTs
- Respect upstream rate limits; add polite User-Agent (already `edh-builder/0.1`)
- Never cache responses keyed by user identity (there is none for AI)

## Coordination with models

| Change | Action |
|--------|--------|
| New Rules version | Re-index RAG only |
| New embedding model | Re-index all local corpora |
| New Scryfall card set | No RAG action; tools return fresh API data |
| New Spellbook variants | No RAG action; tools return fresh API data |
