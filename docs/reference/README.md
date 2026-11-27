# Living API reference

Machine-generated inventory of **every production function, method, class, and typed parameter** in this repository, plus curated flow diagrams.

## Scope

| Included | Excluded |
|----------|----------|
| `frontend/src/**/*.ts` (not `*.spec.ts`) | Unit tests / specs |
| `backend/app/**/*.py` | `backend/tests/**`, `__pycache__` |

Language: **English** (aligned with [`docs/architecture/`](../architecture/)).

## Layout

| Path | Content |
|------|---------|
| [frontend/INDEX.md](./frontend/INDEX.md) | Per-file frontend symbol docs |
| [backend/INDEX.md](./backend/INDEX.md) | Per-file backend symbol docs |
| [flows/](./flows/) | Mermaid flow diagrams |
| [MANIFEST.json](./MANIFEST.json) | Source path + sha256 for drift checks |

## Regenerate

From the repository root:

```bash
./scripts/docs/generate-all.sh
```

Drift check (exit nonzero if sources changed since last manifest):

```bash
./scripts/docs/generate-all.sh --check
```

Generators:

- `scripts/docs/generate-frontend-api.mjs` — TypeScript Compiler API
- `scripts/docs/generate-backend-api.py` — Python `ast`

## Flow diagrams

1. [01-system-overview.md](./flows/01-system-overview.md)
2. [02-submit-turn.md](./flows/02-submit-turn.md)
3. [03-classify-llm.md](./flows/03-classify-llm.md)
4. [04-rag-retrieve.md](./flows/04-rag-retrieve.md)
5. [05-mcp-tool-call.md](./flows/05-mcp-tool-call.md)
6. [06-bootstrap.md](./flows/06-bootstrap.md)
7. [07-backend-gateway.md](./flows/07-backend-gateway.md)
8. [08-glossary-research.md](./flows/08-glossary-research.md)

## Maintenance rule

Cursor agents must keep this tree current. See [`.cursor/rules/living-documentation.mdc`](../../.cursor/rules/living-documentation.mdc) (`alwaysApply: true`).
