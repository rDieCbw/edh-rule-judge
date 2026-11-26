# `backend/app/services/spellbook_cards/spellbook_cards.py`

Generated API reference. Symbols: **2**.

## Reverse call index (same-file)

- `model_validate` ← `get_card`, `list_cards`
- `spellbook_path` ← `get_card`
- `spellbook_request` ← `get_card`, `list_cards`

## Symbols

### `list_cards`
- **Kind:** function
- **File:** `backend/app/services/spellbook_cards/spellbook_cards.py:5`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `q`: `str | None` — optional default=None
  - `limit`: `int | None` — optional default=None
  - `offset`: `int | None` — optional default=None
  - `ordering`: `str | None` — optional default=None
  - `curated`: `bool | None` — optional default=None
  - `matched_by`: `list[str] | None` — optional default=None
  - `count`: `bool | None` — optional default=None
- **Returns:** `PaginatedCardDetailList`
- **Calls:** `PaginatedCardDetailList.model_validate()`, `spellbook_request()`
- **Called by:** see module reverse index / flow diagrams

### `get_card`
- **Kind:** function
- **File:** `backend/app/services/spellbook_cards/spellbook_cards.py:31`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `card_id`: `str`
- **Returns:** `SpellbookCardDetail`
- **Calls:** `SpellbookCardDetail.model_validate()`, `spellbook_path()`, `spellbook_request()`
- **Called by:** see module reverse index / flow diagrams
