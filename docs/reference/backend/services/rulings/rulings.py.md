# `backend/app/services/rulings/rulings.py`

Generated API reference. Symbols: **5**.

## Reverse call index (same-file)

- `model_validate` ← `rulings_by_arena_id`, `rulings_by_card_id`, `rulings_by_mtgo_id`, `rulings_by_multiverse_id`, `rulings_by_set`
- `scryfall_path` ← `rulings_by_arena_id`, `rulings_by_card_id`, `rulings_by_mtgo_id`, `rulings_by_multiverse_id`, `rulings_by_set`
- `scryfall_request` ← `rulings_by_arena_id`, `rulings_by_card_id`, `rulings_by_mtgo_id`, `rulings_by_multiverse_id`, `rulings_by_set`

## Symbols

### `rulings_by_card_id`
- **Kind:** function
- **File:** `backend/app/services/rulings/rulings.py:5`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `card_id`: `str`
- **Returns:** `RulingList`
- **Calls:** `RulingList.model_validate()`, `scryfall_path()`, `scryfall_request()`
- **Called by:** see module reverse index / flow diagrams

### `rulings_by_set`
- **Kind:** function
- **File:** `backend/app/services/rulings/rulings.py:10`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `set_code`: `str`
  - `collector_number`: `str`
- **Returns:** `RulingList`
- **Calls:** `RulingList.model_validate()`, `scryfall_path()`, `scryfall_request()`
- **Called by:** see module reverse index / flow diagrams

### `rulings_by_multiverse_id`
- **Kind:** function
- **File:** `backend/app/services/rulings/rulings.py:15`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `multiverse_id`: `int`
- **Returns:** `RulingList`
- **Calls:** `RulingList.model_validate()`, `scryfall_path()`, `scryfall_request()`
- **Called by:** see module reverse index / flow diagrams

### `rulings_by_mtgo_id`
- **Kind:** function
- **File:** `backend/app/services/rulings/rulings.py:20`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `mtgo_id`: `int`
- **Returns:** `RulingList`
- **Calls:** `RulingList.model_validate()`, `scryfall_path()`, `scryfall_request()`
- **Called by:** see module reverse index / flow diagrams

### `rulings_by_arena_id`
- **Kind:** function
- **File:** `backend/app/services/rulings/rulings.py:25`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `arena_id`: `int`
- **Returns:** `RulingList`
- **Calls:** `RulingList.model_validate()`, `scryfall_path()`, `scryfall_request()`
- **Called by:** see module reverse index / flow diagrams
