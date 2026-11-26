# `backend/app/services/spellbook_properties/spellbook_properties.py`

Generated API reference. Symbols: **2**.

## Reverse call index (same-file)

- `model_validate` ← `get_property`, `list_properties`
- `spellbook_path` ← `get_property`
- `spellbook_request` ← `get_property`, `list_properties`

## Symbols

### `list_properties`
- **Kind:** function
- **File:** `backend/app/services/spellbook_properties/spellbook_properties.py:5`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `limit`: `int | None` — optional default=None
  - `offset`: `int | None` — optional default=None
  - `count`: `bool | None` — optional default=None
- **Returns:** `PaginatedWebsitePropertyList`
- **Calls:** `PaginatedWebsitePropertyList.model_validate()`, `spellbook_request()`
- **Called by:** see module reverse index / flow diagrams

### `get_property`
- **Kind:** function
- **File:** `backend/app/services/spellbook_properties/spellbook_properties.py:19`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `key`: `str`
- **Returns:** `WebsiteProperty`
- **Calls:** `WebsiteProperty.model_validate()`, `spellbook_path()`, `spellbook_request()`
- **Called by:** see module reverse index / flow diagrams
