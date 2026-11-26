# `backend/app/services/spellbook_decks/spellbook_decks.py`

Generated API reference. Symbols: **5**.

## Reverse call index (same-file)

- `model_dump` ← `estimate_bracket`, `find_my_combos`
- `model_validate` ← `card_list_from_text`, `card_list_from_url`, `estimate_bracket`, `explain_query`, `find_my_combos`
- `spellbook_request` ← `card_list_from_text`, `card_list_from_url`, `estimate_bracket`, `explain_query`, `find_my_combos`
- `variants_query_params` ← `find_my_combos`

## Symbols

### `find_my_combos`
- **Kind:** function
- **File:** `backend/app/services/spellbook_decks/spellbook_decks.py:7`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `deck`: `DeckRequest`
  - `q`: `str | None` — optional default=None
  - `limit`: `int | None` — optional default=None
  - `offset`: `int | None` — optional default=None
  - `ordering`: `str | None` — optional default=None
  - `group_by_combo`: `bool | None` — optional default=None
  - `count`: `bool | None` — optional default=None
  - `variant`: `str | None` — optional default=None
- **Returns:** `FindMyCombosPage`
- **Calls:** `FindMyCombosPage.model_validate()`, `deck.model_dump()`, `spellbook_request()`, `variants_query_params()`
- **Called by:** see module reverse index / flow diagrams

### `estimate_bracket`
- **Kind:** function
- **File:** `backend/app/services/spellbook_decks/spellbook_decks.py:37`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `deck`: `DeckRequest`
  - `unknown_commanders`: `bool | None` — optional default=None
- **Returns:** `EstimateBracketResult`
- **Calls:** `EstimateBracketResult.model_validate()`, `deck.model_dump()`, `spellbook_request()`
- **Called by:** see module reverse index / flow diagrams

### `explain_query`
- **Kind:** function
- **File:** `backend/app/services/spellbook_decks/spellbook_decks.py:52`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `q`: `str`
- **Returns:** `QueryExplanation`
- **Calls:** `QueryExplanation.model_validate()`, `spellbook_request()`
- **Called by:** see module reverse index / flow diagrams

### `card_list_from_url`
- **Kind:** function
- **File:** `backend/app/services/spellbook_decks/spellbook_decks.py:57`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `url`: `str`
- **Returns:** `Deck`
- **Calls:** `Deck.model_validate()`, `spellbook_request()`
- **Called by:** see module reverse index / flow diagrams

### `card_list_from_text`
- **Kind:** function
- **File:** `backend/app/services/spellbook_decks/spellbook_decks.py:62`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `text`: `str`
- **Returns:** `Deck`
- **Calls:** `Deck.model_validate()`, `spellbook_request()`
- **Called by:** see module reverse index / flow diagrams
