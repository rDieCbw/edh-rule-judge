# `backend/app/routes/glossary/glossary.py`

Generated API reference. Symbols: **2**.

## Reverse call index (same-file)

- `Query` ← `glossary_ensure_fresh`, `glossary_lookup`
- `ensure_fresh` ← `glossary_ensure_fresh`
- `get` ← `glossary_lookup`
- `lookup_glossary` ← `glossary_lookup`
- `post` ← `glossary_ensure_fresh`

## Symbols

### `glossary_lookup`
- **Kind:** function
- **File:** `backend/app/routes/glossary/glossary.py:10`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.get('/api/glossary/lookup', response_model=GlossaryLookupResult)`
- **HTTP routes:** `router.get('/api/glossary/lookup', response_model=GlossaryLookupResult)`
- **Parameters:**
  - `term`: `str` — optional default=Query(..., min_length=1)
  - `language`: `str | None` — optional default=Query(None)
- **Returns:** `GlossaryLookupResult`
- **Calls:** `Query()`, `lookup_glossary()`, `router.get()`
- **Called by:** see module reverse index / flow diagrams

### `glossary_ensure_fresh`
- **Kind:** function
- **File:** `backend/app/routes/glossary/glossary.py:18`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.post('/api/glossary/ensure-fresh', response_model=GlossaryMeta)`
- **HTTP routes:** `router.post('/api/glossary/ensure-fresh', response_model=GlossaryMeta)`
- **Parameters:**
  - `cr_version`: `str | None` — optional default=Query(None)
- **Returns:** `GlossaryMeta`
- **Calls:** `Query()`, `ensure_fresh()`, `router.post()`
- **Called by:** see module reverse index / flow diagrams
