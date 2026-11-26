# `backend/app/services/spellbook_variants/spellbook_variants.py`

Generated API reference. Symbols: **3**.

## Reverse call index (same-file)

- `model_validate` ← `get_variant`, `list_variants`
- `spellbook_path` ← `get_variant`
- `spellbook_request` ← `get_variant`, `list_variants`

## Symbols

### `list_variants`
- **Kind:** function
- **File:** `backend/app/services/spellbook_variants/spellbook_variants.py:7`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `q`: `str | None` — optional default=None
  - `limit`: `int | None` — optional default=None
  - `offset`: `int | None` — optional default=None
  - `ordering`: `str | None` — optional default=None
  - `group_by_combo`: `bool | None` — optional default=None
  - `count`: `bool | None` — optional default=None
  - `variant`: `str | None` — optional default=None
- **Returns:** `PaginatedVariantList`
- **Calls:** `PaginatedVariantList.model_validate()`, `spellbook_request()`
- **Called by:** see module reverse index / flow diagrams

### `get_variant`
- **Kind:** function
- **File:** `backend/app/services/spellbook_variants/spellbook_variants.py:34`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `variant_id`: `str`
- **Returns:** `Variant`
- **Calls:** `Variant.model_validate()`, `spellbook_path()`, `spellbook_request()`
- **Called by:** see module reverse index / flow diagrams

### `variants_query_params`
- **Kind:** function
- **File:** `backend/app/services/spellbook_variants/spellbook_variants.py:39`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `q`: `str | None` — optional default=None
  - `limit`: `int | None` — optional default=None
  - `offset`: `int | None` — optional default=None
  - `ordering`: `str | None` — optional default=None
  - `group_by_combo`: `bool | None` — optional default=None
  - `count`: `bool | None` — optional default=None
  - `variant`: `str | None` — optional default=None
- **Returns:** `dict[str, Any]`
- **Calls:** *(none in body)*
- **Called by:** see module reverse index / flow diagrams
