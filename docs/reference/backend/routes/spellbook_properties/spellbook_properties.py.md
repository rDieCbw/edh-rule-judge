# `backend/app/routes/spellbook_properties/spellbook_properties.py`

Generated API reference. Symbols: **2**.

## Reverse call index (same-file)

- `Query` ← `properties`
- `get` ← `properties`, `property_by_key`
- `get_property` ← `property_by_key`
- `list_properties` ← `properties`

## Symbols

### `properties`
- **Kind:** function
- **File:** `backend/app/routes/spellbook_properties/spellbook_properties.py:13`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.get('/api/spellbook/properties', response_model=PaginatedWebsitePropertyList)`
- **HTTP routes:** `router.get('/api/spellbook/properties', response_model=PaginatedWebsitePropertyList)`
- **Parameters:**
  - `limit`: `Annotated[int | None, Query(ge=1)]` — optional default=None
  - `offset`: `Annotated[int | None, Query(ge=0)]` — optional default=None
  - `count`: `Annotated[bool | None, Query()]` — optional default=None
- **Returns:** `PaginatedWebsitePropertyList`
- **Calls:** `Query()`, `list_properties()`, `router.get()`
- **Called by:** see module reverse index / flow diagrams

### `property_by_key`
- **Kind:** function
- **File:** `backend/app/routes/spellbook_properties/spellbook_properties.py:22`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.get('/api/spellbook/properties/{key}', response_model=WebsiteProperty)`
- **HTTP routes:** `router.get('/api/spellbook/properties/{key}', response_model=WebsiteProperty)`
- **Parameters:**
  - `key`: `str`
- **Returns:** `WebsiteProperty`
- **Calls:** `get_property()`, `router.get()`
- **Called by:** see module reverse index / flow diagrams
