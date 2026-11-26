# `backend/app/services/spellbook_aliases/spellbook_aliases.py`

Generated API reference. Symbols: **2**.

## Reverse call index (same-file)

- `model_validate` ← `get_alias`, `list_aliases`
- `spellbook_path` ← `get_alias`
- `spellbook_request` ← `get_alias`, `list_aliases`

## Symbols

### `list_aliases`
- **Kind:** function
- **File:** `backend/app/services/spellbook_aliases/spellbook_aliases.py:5`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `limit`: `int | None` — optional default=None
  - `offset`: `int | None` — optional default=None
  - `count`: `bool | None` — optional default=None
- **Returns:** `PaginatedVariantAliasList`
- **Calls:** `PaginatedVariantAliasList.model_validate()`, `spellbook_request()`
- **Called by:** see module reverse index / flow diagrams

### `get_alias`
- **Kind:** function
- **File:** `backend/app/services/spellbook_aliases/spellbook_aliases.py:19`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `alias_id`: `str`
- **Returns:** `VariantAlias`
- **Calls:** `VariantAlias.model_validate()`, `spellbook_path()`, `spellbook_request()`
- **Called by:** see module reverse index / flow diagrams
