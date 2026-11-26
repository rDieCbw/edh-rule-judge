# `backend/app/routes/spellbook_aliases/spellbook_aliases.py`

Generated API reference. Symbols: **2**.

## Reverse call index (same-file)

- `Query` ← `aliases`
- `get` ← `alias`, `aliases`
- `get_alias` ← `alias`
- `list_aliases` ← `aliases`

## Symbols

### `aliases`
- **Kind:** function
- **File:** `backend/app/routes/spellbook_aliases/spellbook_aliases.py:13`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.get('/api/spellbook/variant-aliases', response_model=PaginatedVariantAliasList)`
- **HTTP routes:** `router.get('/api/spellbook/variant-aliases', response_model=PaginatedVariantAliasList)`
- **Parameters:**
  - `limit`: `Annotated[int | None, Query(ge=1)]` — optional default=None
  - `offset`: `Annotated[int | None, Query(ge=0)]` — optional default=None
  - `count`: `Annotated[bool | None, Query()]` — optional default=None
- **Returns:** `PaginatedVariantAliasList`
- **Calls:** `Query()`, `list_aliases()`, `router.get()`
- **Called by:** see module reverse index / flow diagrams

### `alias`
- **Kind:** function
- **File:** `backend/app/routes/spellbook_aliases/spellbook_aliases.py:22`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.get('/api/spellbook/variant-aliases/{alias_id}', response_model=VariantAlias)`
- **HTTP routes:** `router.get('/api/spellbook/variant-aliases/{alias_id}', response_model=VariantAlias)`
- **Parameters:**
  - `alias_id`: `str`
- **Returns:** `VariantAlias`
- **Calls:** `get_alias()`, `router.get()`
- **Called by:** see module reverse index / flow diagrams
