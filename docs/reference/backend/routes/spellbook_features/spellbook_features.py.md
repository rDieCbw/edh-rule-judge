# `backend/app/routes/spellbook_features/spellbook_features.py`

Generated API reference. Symbols: **2**.

## Reverse call index (same-file)

- `Query` ← `features`
- `get` ← `feature`, `features`
- `get_feature` ← `feature`
- `list_features` ← `features`

## Symbols

### `features`
- **Kind:** function
- **File:** `backend/app/routes/spellbook_features/spellbook_features.py:13`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.get('/api/spellbook/features', response_model=PaginatedFeatureList)`
- **HTTP routes:** `router.get('/api/spellbook/features', response_model=PaginatedFeatureList)`
- **Parameters:**
  - `q`: `Annotated[str | None, Query()]` — optional default=None
  - `limit`: `Annotated[int | None, Query(ge=1)]` — optional default=None
  - `offset`: `Annotated[int | None, Query(ge=0)]` — optional default=None
  - `cards`: `Annotated[list[int] | None, Query(description='Números de cartas que produzem a feature.')]` — optional default=None
  - `status`: `Annotated[list[str] | None, Query()]` — optional default=None
  - `count`: `Annotated[bool | None, Query()]` — optional default=None
- **Returns:** `PaginatedFeatureList`
- **Calls:** `Query()`, `list_features()`, `router.get()`
- **Called by:** see module reverse index / flow diagrams

### `feature`
- **Kind:** function
- **File:** `backend/app/routes/spellbook_features/spellbook_features.py:25`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.get('/api/spellbook/features/{feature_id}', response_model=Feature)`
- **HTTP routes:** `router.get('/api/spellbook/features/{feature_id}', response_model=Feature)`
- **Parameters:**
  - `feature_id`: `int`
- **Returns:** `Feature`
- **Calls:** `get_feature()`, `router.get()`
- **Called by:** see module reverse index / flow diagrams
