# `backend/app/routes/catalogs/catalogs.py`

Generated API reference. Symbols: **1**.

## Reverse call index (same-file)

- `get` ← `catalog`
- `get_catalog` ← `catalog`

## Symbols

### `catalog`
- **Kind:** function
- **File:** `backend/app/routes/catalogs/catalogs.py:10`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.get('/api/catalogs/{name}', response_model=Catalog)`
- **HTTP routes:** `router.get('/api/catalogs/{name}', response_model=Catalog)`
- **Parameters:**
  - `name`: `CatalogName`
- **Returns:** `Catalog`
- **Calls:** `get_catalog()`, `router.get()`
- **Called by:** see module reverse index / flow diagrams
