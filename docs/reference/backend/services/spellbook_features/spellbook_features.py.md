# `backend/app/services/spellbook_features/spellbook_features.py`

Generated API reference. Symbols: **2**.

## Reverse call index (same-file)

- `model_validate` ← `get_feature`, `list_features`
- `spellbook_path` ← `get_feature`
- `spellbook_request` ← `get_feature`, `list_features`

## Symbols

### `list_features`
- **Kind:** function
- **File:** `backend/app/services/spellbook_features/spellbook_features.py:5`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `q`: `str | None` — optional default=None
  - `limit`: `int | None` — optional default=None
  - `offset`: `int | None` — optional default=None
  - `cards`: `list[int] | None` — optional default=None
  - `status`: `list[str] | None` — optional default=None
  - `count`: `bool | None` — optional default=None
- **Returns:** `PaginatedFeatureList`
- **Calls:** `PaginatedFeatureList.model_validate()`, `spellbook_request()`
- **Called by:** see module reverse index / flow diagrams

### `get_feature`
- **Kind:** function
- **File:** `backend/app/services/spellbook_features/spellbook_features.py:29`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `feature_id`: `int`
- **Returns:** `Feature`
- **Calls:** `Feature.model_validate()`, `spellbook_path()`, `spellbook_request()`
- **Called by:** see module reverse index / flow diagrams
