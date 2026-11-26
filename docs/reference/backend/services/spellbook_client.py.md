# `backend/app/services/spellbook_client.py`

Generated API reference. Symbols: **2**.

## Reverse call index (same-file)

- `HTTPException` ← `spellbook_request`
- `dict` ← `spellbook_request`
- `get` ← `spellbook_request`
- `isinstance` ← `spellbook_request`
- `items` ← `spellbook_request`
- `join` ← `spellbook_path`
- `json` ← `spellbook_request`
- `quote` ← `spellbook_path`
- `request` ← `spellbook_request`
- `str` ← `spellbook_path`

## Symbols

### `spellbook_path`
- **Kind:** function
- **File:** `backend/app/services/spellbook_client.py:14`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `*parts`: `object` — optional
- **Returns:** `str`
- **Calls:** `'/'.join()`, `quote()`, `str()`
- **Called by:** see module reverse index / flow diagrams

### `spellbook_request`
- **Kind:** function
- **File:** `backend/app/services/spellbook_client.py:20`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `method`: `str`
  - `path`: `str`
  - `params`: `dict[str, Any] | None` — optional default=None
  - `json`: `dict[str, Any] | None` — optional default=None
  - `content`: `str | None` — optional default=None
  - `content_type`: `str | None` — optional default=None
- **Returns:** `dict[str, Any] | list[Any]`
- **Calls:** `HTTPException()`, `body.get()`, `dict()`, `httpx.request()`, `isinstance()`, `params.items()`, `response.json()`
- **Called by:** see module reverse index / flow diagrams
