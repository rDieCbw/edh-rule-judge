# `backend/app/routes/rulings/rulings.py`

Generated API reference. Symbols: **5**.

## Reverse call index (same-file)

- `get` ← `by_arena_id`, `by_card_id`, `by_mtgo_id`, `by_multiverse_id`, `by_set`
- `rulings_by_arena_id` ← `by_arena_id`
- `rulings_by_card_id` ← `by_card_id`
- `rulings_by_mtgo_id` ← `by_mtgo_id`
- `rulings_by_multiverse_id` ← `by_multiverse_id`
- `rulings_by_set` ← `by_set`
- `str` ← `by_card_id`

## Symbols

### `by_card_id`
- **Kind:** function
- **File:** `backend/app/routes/rulings/rulings.py:18`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.get('/api/rulings/cards/{card_id}', response_model=RulingList)`
- **HTTP routes:** `router.get('/api/rulings/cards/{card_id}', response_model=RulingList)`
- **Parameters:**
  - `card_id`: `UUID`
- **Returns:** `RulingList`
- **Calls:** `router.get()`, `rulings_by_card_id()`, `str()`
- **Called by:** see module reverse index / flow diagrams

### `by_set`
- **Kind:** function
- **File:** `backend/app/routes/rulings/rulings.py:24`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.get('/api/rulings/cards/{set_code}/{collector_number}', response_model=RulingList)`
- **HTTP routes:** `router.get('/api/rulings/cards/{set_code}/{collector_number}', response_model=RulingList)`
- **Parameters:**
  - `set_code`: `str`
  - `collector_number`: `str`
- **Returns:** `RulingList`
- **Calls:** `router.get()`, `rulings_by_set()`
- **Called by:** see module reverse index / flow diagrams

### `by_multiverse_id`
- **Kind:** function
- **File:** `backend/app/routes/rulings/rulings.py:29`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.get('/api/rulings/multiverse/{multiverse_id}', response_model=RulingList)`
- **HTTP routes:** `router.get('/api/rulings/multiverse/{multiverse_id}', response_model=RulingList)`
- **Parameters:**
  - `multiverse_id`: `int`
- **Returns:** `RulingList`
- **Calls:** `router.get()`, `rulings_by_multiverse_id()`
- **Called by:** see module reverse index / flow diagrams

### `by_mtgo_id`
- **Kind:** function
- **File:** `backend/app/routes/rulings/rulings.py:34`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.get('/api/rulings/mtgo/{mtgo_id}', response_model=RulingList)`
- **HTTP routes:** `router.get('/api/rulings/mtgo/{mtgo_id}', response_model=RulingList)`
- **Parameters:**
  - `mtgo_id`: `int`
- **Returns:** `RulingList`
- **Calls:** `router.get()`, `rulings_by_mtgo_id()`
- **Called by:** see module reverse index / flow diagrams

### `by_arena_id`
- **Kind:** function
- **File:** `backend/app/routes/rulings/rulings.py:39`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.get('/api/rulings/arena/{arena_id}', response_model=RulingList)`
- **HTTP routes:** `router.get('/api/rulings/arena/{arena_id}', response_model=RulingList)`
- **Parameters:**
  - `arena_id`: `int`
- **Returns:** `RulingList`
- **Calls:** `router.get()`, `rulings_by_arena_id()`
- **Called by:** see module reverse index / flow diagrams
