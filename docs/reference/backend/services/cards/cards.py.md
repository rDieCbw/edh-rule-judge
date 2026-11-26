# `backend/app/services/cards/cards.py`

Generated API reference. Symbols: **13**.

## Reverse call index (same-file)

- `append` ← `card_by_set`
- `model_dump` ← `collect_cards`
- `model_validate` ← `autocomplete_cards`, `card_by_arena_id`, `card_by_cardmarket_id`, `card_by_id`, `card_by_mtgo_id`, `card_by_multiverse_id`, `card_by_set`, `card_by_tcgplayer_id`, `collect_cards`, `list_cards`, `named_card`, `random_card`, `search_cards`
- `scryfall_path` ← `card_by_arena_id`, `card_by_cardmarket_id`, `card_by_id`, `card_by_mtgo_id`, `card_by_multiverse_id`, `card_by_set`, `card_by_tcgplayer_id`
- `scryfall_request` ← `autocomplete_cards`, `card_by_arena_id`, `card_by_cardmarket_id`, `card_by_id`, `card_by_mtgo_id`, `card_by_multiverse_id`, `card_by_set`, `card_by_tcgplayer_id`, `collect_cards`, `list_cards`, `named_card`, `random_card`, `search_cards`

## Symbols

### `list_cards`
- **Kind:** function
- **File:** `backend/app/services/cards/cards.py:28`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `page`: `int | None` — optional default=None
- **Returns:** `CardList`
- **Calls:** `CardList.model_validate()`, `scryfall_request()`
- **Called by:** see module reverse index / flow diagrams

### `search_cards`
- **Kind:** function
- **File:** `backend/app/services/cards/cards.py:34`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `query`: `str`
  - `unique`: `SearchUnique | None` — optional default=None
  - `order`: `SearchOrder | None` — optional default=None
  - `direction`: `SearchDirection | None` — optional default=None
  - `include_extras`: `bool | None` — optional default=None
  - `include_multilingual`: `bool | None` — optional default=None
  - `include_variations`: `bool | None` — optional default=None
  - `page`: `int | None` — optional default=None
- **Returns:** `CardList`
- **Calls:** `CardList.model_validate()`, `scryfall_request()`
- **Called by:** see module reverse index / flow diagrams

### `named_card`
- **Kind:** function
- **File:** `backend/app/services/cards/cards.py:63`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `exact`: `str | None` — optional default=None
  - `fuzzy`: `str | None` — optional default=None
  - `set_code`: `str | None` — optional default=None
- **Returns:** `Card`
- **Calls:** `Card.model_validate()`, `scryfall_request()`
- **Called by:** see module reverse index / flow diagrams

### `autocomplete_cards`
- **Kind:** function
- **File:** `backend/app/services/cards/cards.py:78`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `query`: `str`
  - `include_extras`: `bool | None` — optional default=None
- **Returns:** `Catalog`
- **Calls:** `Catalog.model_validate()`, `scryfall_request()`
- **Called by:** see module reverse index / flow diagrams

### `random_card`
- **Kind:** function
- **File:** `backend/app/services/cards/cards.py:88`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `query`: `str | None` — optional default=None
- **Returns:** `Card`
- **Calls:** `Card.model_validate()`, `scryfall_request()`
- **Called by:** see module reverse index / flow diagrams

### `card_by_id`
- **Kind:** function
- **File:** `backend/app/services/cards/cards.py:93`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `card_id`: `str`
- **Returns:** `Card`
- **Calls:** `Card.model_validate()`, `scryfall_path()`, `scryfall_request()`
- **Called by:** see module reverse index / flow diagrams

### `card_by_set`
- **Kind:** function
- **File:** `backend/app/services/cards/cards.py:98`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `set_code`: `str`
  - `collector_number`: `str`
  - `lang`: `str | None` — optional default=None
- **Returns:** `Card`
- **Calls:** `Card.model_validate()`, `parts.append()`, `scryfall_path()`, `scryfall_request()`
- **Called by:** see module reverse index / flow diagrams

### `card_by_multiverse_id`
- **Kind:** function
- **File:** `backend/app/services/cards/cards.py:106`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `multiverse_id`: `int`
- **Returns:** `Card`
- **Calls:** `Card.model_validate()`, `scryfall_path()`, `scryfall_request()`
- **Called by:** see module reverse index / flow diagrams

### `card_by_mtgo_id`
- **Kind:** function
- **File:** `backend/app/services/cards/cards.py:111`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `mtgo_id`: `int`
- **Returns:** `Card`
- **Calls:** `Card.model_validate()`, `scryfall_path()`, `scryfall_request()`
- **Called by:** see module reverse index / flow diagrams

### `card_by_arena_id`
- **Kind:** function
- **File:** `backend/app/services/cards/cards.py:116`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `arena_id`: `int`
- **Returns:** `Card`
- **Calls:** `Card.model_validate()`, `scryfall_path()`, `scryfall_request()`
- **Called by:** see module reverse index / flow diagrams

### `card_by_tcgplayer_id`
- **Kind:** function
- **File:** `backend/app/services/cards/cards.py:121`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `tcgplayer_id`: `int`
- **Returns:** `Card`
- **Calls:** `Card.model_validate()`, `scryfall_path()`, `scryfall_request()`
- **Called by:** see module reverse index / flow diagrams

### `card_by_cardmarket_id`
- **Kind:** function
- **File:** `backend/app/services/cards/cards.py:126`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `cardmarket_id`: `int`
- **Returns:** `Card`
- **Calls:** `Card.model_validate()`, `scryfall_path()`, `scryfall_request()`
- **Called by:** see module reverse index / flow diagrams

### `collect_cards`
- **Kind:** function
- **File:** `backend/app/services/cards/cards.py:131`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `body`: `CardCollectionRequest`
- **Returns:** `CardCollection`
- **Calls:** `CardCollection.model_validate()`, `body.model_dump()`, `scryfall_request()`
- **Called by:** see module reverse index / flow diagrams
