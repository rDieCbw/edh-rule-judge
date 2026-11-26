# `backend/app/schemas/cards.py`

Generated API reference. Symbols: **8**.

## Reverse call index (same-file)

- `ValueError` ← `CardIdentifier.matches_scryfall_schema`
- `any` ← `CardIdentifier.matches_scryfall_schema`
- `model_validator` ← `CardIdentifier.matches_scryfall_schema`

## Symbols

### `RelatedCard`
- **Kind:** class
- **File:** `backend/app/schemas/cards.py:15`
- **Export:** yes
- **Visibility:** public
- **Called by:** see module reverse index / flow diagrams

### `CardFace`
- **Kind:** class
- **File:** `backend/app/schemas/cards.py:26`
- **Export:** yes
- **Visibility:** public
- **Called by:** see module reverse index / flow diagrams

### `Card`
- **Kind:** class
- **File:** `backend/app/schemas/cards.py:45`
- **Export:** yes
- **Visibility:** public
- **Called by:** see module reverse index / flow diagrams

### `CardList`
- **Kind:** class
- **File:** `backend/app/schemas/cards.py:90`
- **Export:** yes
- **Visibility:** public
- **Called by:** see module reverse index / flow diagrams

### `CardIdentifier`
- **Kind:** class
- **File:** `backend/app/schemas/cards.py:94`
- **Export:** yes
- **Visibility:** public
- **Called by:** see module reverse index / flow diagrams

### `CardIdentifier.matches_scryfall_schema`
- **Kind:** method
- **File:** `backend/app/schemas/cards.py:107`
- **Export:** no
- **Visibility:** public
- **Decorators:** `model_validator(mode='after')`
- **Parameters:**
  - `self`: `Any`
- **Returns:** `'CardIdentifier'`
- **Calls:** `ValueError()`, `any()`, `model_validator()`
- **Called by:** see module reverse index / flow diagrams

### `CardCollectionRequest`
- **Kind:** class
- **File:** `backend/app/schemas/cards.py:129`
- **Export:** yes
- **Visibility:** public
- **Called by:** see module reverse index / flow diagrams

### `CardCollection`
- **Kind:** class
- **File:** `backend/app/schemas/cards.py:135`
- **Export:** yes
- **Visibility:** public
- **Called by:** see module reverse index / flow diagrams
