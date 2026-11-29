# 14 — Phase H removals / migrations

## Removed as operational execution

| Item | Action |
|------|--------|
| `702.4b` / `702.7b` → `704.5*` REQUIRES_CHECK edges | Deleted from `requires_check.json` and patched out of `graph.json` |
| Engine dependence on requires_check for SBA timing | Never used by `resolveSituational` / `stabilizeGame` — native `704.3` loop |

## Retained (documentary)

| Item | Role |
|------|------|
| `REQUIRES_CHECK` from `510.4` → `510.1a/c/d`, `509.1h`, `704.3`, `704.5*` | Explanation pins / auditor mustKeep for **narration** |
| Layer/commander/replacement catalog edges | Documentary; not combat execution |
| RAG + graph expand + prune | AI explanation context only |

## Still REFACTOR / future MERGE

| Item | Notes |
|------|-------|
| `answer-postprocess.ts` | Still imported for `VerdictValue` / citation helpers — merge into `answer-schema` later |
| Orchestrator monolith | Stages annotated (6 resolve, 7 trail validate); full 1–8 extract continues incrementally |

## Do not reintroduce

- FE tables `event → rule ids` for execution
- Keyword ability rules as SBA schedulers
- Treating `coverage: guaranteed` as simulation correctness
