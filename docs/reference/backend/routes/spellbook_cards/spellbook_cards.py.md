# `backend/app/routes/spellbook_cards/spellbook_cards.py`

Generated API reference. Symbols: **2**.

## Reverse call index (same-file)

- `Query` ← `cards`
- `get` ← `card`, `cards`
- `get_card` ← `card`
- `list_cards` ← `cards`

## Symbols

### `cards`
- **Kind:** function
- **File:** `backend/app/routes/spellbook_cards/spellbook_cards.py:13`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.get('/api/spellbook/cards', response_model=PaginatedCardDetailList)`
- **HTTP routes:** `router.get('/api/spellbook/cards', response_model=PaginatedCardDetailList)`
- **Parameters:**
  - `q`: `Annotated[str | None, Query(description='Busca de cartas no Spellbook.')]` — optional default=None
  - `limit`: `Annotated[int | None, Query(ge=1)]` — optional default=None
  - `offset`: `Annotated[int | None, Query(ge=0)]` — optional default=None
  - `ordering`: `Annotated[str | None, Query()]` — optional default=None
  - `curated`: `Annotated[bool | None, Query(description='Só cartas curadas.')]` — optional default=None
  - `matched_by`: `Annotated[list[str] | None, Query(alias='matchedBy')]` — optional default=None
  - `count`: `Annotated[bool | None, Query()]` — optional default=None
- **Returns:** `PaginatedCardDetailList`
- **Calls:** `Query()`, `list_cards()`, `router.get()`
- **Called by:** see module reverse index / flow diagrams

### `card`
- **Kind:** function
- **File:** `backend/app/routes/spellbook_cards/spellbook_cards.py:34`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.get('/api/spellbook/cards/{card_id}', response_model=SpellbookCardDetail)`
- **HTTP routes:** `router.get('/api/spellbook/cards/{card_id}', response_model=SpellbookCardDetail)`
- **Parameters:**
  - `card_id`: `str`
- **Returns:** `SpellbookCardDetail`
- **Calls:** `get_card()`, `router.get()`
- **Called by:** see module reverse index / flow diagrams
