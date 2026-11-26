# `backend/app/routes/spellbook_decks/spellbook_decks.py`

Generated API reference. Symbols: **5**.

## Reverse call index (same-file)

- `Body` ← `from_text`
- `Query` ← `bracket`, `explain`, `find_combos`, `from_url`
- `fetch_card_list_from_text` ← `from_text`
- `fetch_card_list_from_url` ← `from_url`
- `fetch_estimate_bracket` ← `bracket`
- `fetch_explain_query` ← `explain`
- `fetch_find_my_combos` ← `find_combos`
- `get` ← `explain`, `from_url`
- `post` ← `bracket`, `find_combos`, `from_text`

## Symbols

### `find_combos`
- **Kind:** function
- **File:** `backend/app/routes/spellbook_decks/spellbook_decks.py:28`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.post('/api/spellbook/find-my-combos', response_model=FindMyCombosPage)`
- **HTTP routes:** `router.post('/api/spellbook/find-my-combos', response_model=FindMyCombosPage)`
- **Parameters:**
  - `deck`: `DeckRequest`
  - `q`: `Annotated[str | None, Query()]` — optional default=None
  - `limit`: `Annotated[int | None, Query(ge=1)]` — optional default=None
  - `offset`: `Annotated[int | None, Query(ge=0)]` — optional default=None
  - `ordering`: `Annotated[str | None, Query()]` — optional default=None
  - `group_by_combo`: `Annotated[bool | None, Query(alias='groupByCombo')]` — optional default=None
  - `count`: `Annotated[bool | None, Query()]` — optional default=None
  - `variant`: `Annotated[str | None, Query()]` — optional default=None
- **Returns:** `FindMyCombosPage`
- **Calls:** `Query()`, `fetch_find_my_combos()`, `router.post()`
- **Called by:** see module reverse index / flow diagrams

### `bracket`
- **Kind:** function
- **File:** `backend/app/routes/spellbook_decks/spellbook_decks.py:52`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.post('/api/spellbook/estimate-bracket', response_model=EstimateBracketResult)`
- **HTTP routes:** `router.post('/api/spellbook/estimate-bracket', response_model=EstimateBracketResult)`
- **Parameters:**
  - `deck`: `DeckRequest`
  - `unknown_commanders`: `Annotated[bool | None, Query(alias='unknownCommanders', description='Lista vazia de commanders conta como desconhecida.')]` — optional default=None
- **Returns:** `EstimateBracketResult`
- **Calls:** `Query()`, `fetch_estimate_bracket()`, `router.post()`
- **Called by:** see module reverse index / flow diagrams

### `explain`
- **Kind:** function
- **File:** `backend/app/routes/spellbook_decks/spellbook_decks.py:63`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.get('/api/spellbook/explain-query', response_model=QueryExplanation)`
- **HTTP routes:** `router.get('/api/spellbook/explain-query', response_model=QueryExplanation)`
- **Parameters:**
  - `q`: `Annotated[str, Query(min_length=1, description='Query do syntax guide para explicar.')]`
- **Returns:** `QueryExplanation`
- **Calls:** `Query()`, `fetch_explain_query()`, `router.get()`
- **Called by:** see module reverse index / flow diagrams

### `from_url`
- **Kind:** function
- **File:** `backend/app/routes/spellbook_decks/spellbook_decks.py:70`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.get('/api/spellbook/card-list-from-url', response_model=Deck)`
- **HTTP routes:** `router.get('/api/spellbook/card-list-from-url', response_model=Deck)`
- **Parameters:**
  - `url`: `Annotated[str, Query(min_length=1, description='URL de lista de cartas suportada pelo Spellbook.')]`
- **Returns:** `Deck`
- **Calls:** `Query()`, `fetch_card_list_from_url()`, `router.get()`
- **Called by:** see module reverse index / flow diagrams

### `from_text`
- **Kind:** function
- **File:** `backend/app/routes/spellbook_decks/spellbook_decks.py:77`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.post('/api/spellbook/card-list-from-text', response_model=Deck)`
- **HTTP routes:** `router.post('/api/spellbook/card-list-from-text', response_model=Deck)`
- **Parameters:**
  - `text`: `Annotated[str, Body(media_type='text/plain', description='Uma carta por linha.')]`
- **Returns:** `Deck`
- **Calls:** `Body()`, `fetch_card_list_from_text()`, `router.post()`
- **Called by:** see module reverse index / flow diagrams
