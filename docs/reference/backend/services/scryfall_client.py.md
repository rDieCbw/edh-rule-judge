# `backend/app/services/scryfall_client.py`

Generated API reference. Symbols: **2**.

## Reverse call index (same-file)

- `HTTPException` ← `scryfall_request`
- `get` ← `scryfall_request`
- `items` ← `scryfall_request`
- `join` ← `scryfall_path`
- `json` ← `scryfall_request`
- `quote` ← `scryfall_path`
- `request` ← `scryfall_request`
- `str` ← `scryfall_path`

## Symbols

### `scryfall_path`
- **Kind:** function
- **File:** `backend/app/services/scryfall_client.py:14`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `*parts`: `object` — optional
- **Returns:** `str`
- **Calls:** `'/'.join()`, `quote()`, `str()`
- **Called by:** see module reverse index / flow diagrams

### `scryfall_request`
- **Kind:** function
- **File:** `backend/app/services/scryfall_client.py:20`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `method`: `str`
  - `path`: `str`
  - `params`: `dict[str, Any] | None` — optional default=None
  - `json`: `dict[str, Any] | None` — optional default=None
- **Returns:** `dict[str, Any]`
- **Calls:** `HTTPException()`, `httpx.request()`, `params.items()`, `response.json()`, `response.json().get()`
- **Called by:** see module reverse index / flow diagrams
