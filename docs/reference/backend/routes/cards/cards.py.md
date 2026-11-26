# `backend/app/routes/cards/cards.py`

Generated API reference. Symbols: **13**.

## Reverse call index (same-file)

- `HTTPException` ← `named`
- `Query` ← `autocomplete`, `by_set`, `list_card_page`, `named`, `random`, `search`
- `autocomplete_cards` ← `autocomplete`
- `card_by_arena_id` ← `by_arena_id`
- `card_by_cardmarket_id` ← `by_cardmarket_id`
- `card_by_id` ← `by_id`
- `card_by_mtgo_id` ← `by_mtgo_id`
- `card_by_multiverse_id` ← `by_multiverse_id`
- `card_by_set` ← `by_set`
- `card_by_tcgplayer_id` ← `by_tcgplayer_id`
- `collect_cards` ← `collection`
- `get` ← `autocomplete`, `by_arena_id`, `by_cardmarket_id`, `by_id`, `by_mtgo_id`, `by_multiverse_id`, `by_set`, `by_tcgplayer_id`, `list_card_page`, `named`, `random`, `search`
- `list_cards` ← `list_card_page`
- `named_card` ← `named`
- `post` ← `collection`
- `random_card` ← `random`
- `search_cards` ← `search`
- `str` ← `by_id`

## Symbols

### `list_card_page`
- **Kind:** function
- **File:** `backend/app/routes/cards/cards.py:31`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.get('/api/cards', response_model=CardList)`
- **HTTP routes:** `router.get('/api/cards', response_model=CardList)`
- **Parameters:**
  - `page`: `Annotated[int | None, Query(ge=1, description='Página do catálogo de cartas. Cada chamada traz só essa página.')]` — optional default=None
- **Returns:** `CardList`
- **Calls:** `Query()`, `list_cards()`, `router.get()`
- **Called by:** see module reverse index / flow diagrams

### `search`
- **Kind:** function
- **File:** `backend/app/routes/cards/cards.py:38`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.get('/api/cards/search', response_model=CardList)`
- **HTTP routes:** `router.get('/api/cards/search', response_model=CardList)`
- **Parameters:**
  - `q`: `Annotated[str, Query(min_length=1, description='Consulta na sintaxe do Scryfall.')]`
  - `unique`: `Annotated[SearchUnique | None, Query(description='Agrupa por carta, arte ou impressão.')]` — optional default=None
  - `order`: `Annotated[SearchOrder | None, Query(description='Campo usado para ordenar.')]` — optional default=None
  - `dir`: `Annotated[SearchDirection | None, Query(description='Sentido da ordenação.')]` — optional default=None
  - `include_extras`: `Annotated[bool | None, Query(description='Inclui extras, como tokens.')]` — optional default=None
  - `include_multilingual`: `Annotated[bool | None, Query(description='Inclui impressões em outros idiomas.')]` — optional default=None
  - `include_variations`: `Annotated[bool | None, Query(description='Inclui variações de arte.')]` — optional default=None
  - `page`: `Annotated[int | None, Query(ge=1, description='Página da busca.')]` — optional default=None
- **Returns:** `CardList`
- **Calls:** `Query()`, `router.get()`, `search_cards()`
- **Called by:** see module reverse index / flow diagrams

### `named`
- **Kind:** function
- **File:** `backend/app/routes/cards/cards.py:61`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.get('/api/cards/named', response_model=Card)`
- **HTTP routes:** `router.get('/api/cards/named', response_model=Card)`
- **Parameters:**
  - `exact`: `Annotated[str | None, Query(description='Nome exato da carta.')]` — optional default=None
  - `fuzzy`: `Annotated[str | None, Query(description='Nome aproximado da carta.')]` — optional default=None
  - `set`: `Annotated[str | None, Query(description="Código do set, como 'cmm'.")]` — optional default=None
- **Returns:** `Card`
- **Calls:** `HTTPException()`, `Query()`, `named_card()`, `router.get()`
- **Called by:** see module reverse index / flow diagrams

### `autocomplete`
- **Kind:** function
- **File:** `backend/app/routes/cards/cards.py:73`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.get('/api/cards/autocomplete', response_model=Catalog)`
- **HTTP routes:** `router.get('/api/cards/autocomplete', response_model=Catalog)`
- **Parameters:**
  - `q`: `Annotated[str, Query(min_length=1, description='Começo do nome da carta.')]`
  - `include_extras`: `Annotated[bool | None, Query(description='Inclui extras no autocomplete.')]` — optional default=None
- **Returns:** `Catalog`
- **Calls:** `Query()`, `autocomplete_cards()`, `router.get()`
- **Called by:** see module reverse index / flow diagrams

### `random`
- **Kind:** function
- **File:** `backend/app/routes/cards/cards.py:81`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.get('/api/cards/random', response_model=Card)`
- **HTTP routes:** `router.get('/api/cards/random', response_model=Card)`
- **Parameters:**
  - `q`: `Annotated[str | None, Query(description='Se vier preenchido, a carta aleatória também obedece à busca.')]` — optional default=None
- **Returns:** `Card`
- **Calls:** `Query()`, `random_card()`, `router.get()`
- **Called by:** see module reverse index / flow diagrams

### `by_multiverse_id`
- **Kind:** function
- **File:** `backend/app/routes/cards/cards.py:88`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.get('/api/cards/multiverse/{multiverse_id}', response_model=Card)`
- **HTTP routes:** `router.get('/api/cards/multiverse/{multiverse_id}', response_model=Card)`
- **Parameters:**
  - `multiverse_id`: `int`
- **Returns:** `Card`
- **Calls:** `card_by_multiverse_id()`, `router.get()`
- **Called by:** see module reverse index / flow diagrams

### `by_mtgo_id`
- **Kind:** function
- **File:** `backend/app/routes/cards/cards.py:93`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.get('/api/cards/mtgo/{mtgo_id}', response_model=Card)`
- **HTTP routes:** `router.get('/api/cards/mtgo/{mtgo_id}', response_model=Card)`
- **Parameters:**
  - `mtgo_id`: `int`
- **Returns:** `Card`
- **Calls:** `card_by_mtgo_id()`, `router.get()`
- **Called by:** see module reverse index / flow diagrams

### `by_arena_id`
- **Kind:** function
- **File:** `backend/app/routes/cards/cards.py:98`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.get('/api/cards/arena/{arena_id}', response_model=Card)`
- **HTTP routes:** `router.get('/api/cards/arena/{arena_id}', response_model=Card)`
- **Parameters:**
  - `arena_id`: `int`
- **Returns:** `Card`
- **Calls:** `card_by_arena_id()`, `router.get()`
- **Called by:** see module reverse index / flow diagrams

### `by_tcgplayer_id`
- **Kind:** function
- **File:** `backend/app/routes/cards/cards.py:103`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.get('/api/cards/tcgplayer/{tcgplayer_id}', response_model=Card)`
- **HTTP routes:** `router.get('/api/cards/tcgplayer/{tcgplayer_id}', response_model=Card)`
- **Parameters:**
  - `tcgplayer_id`: `int`
- **Returns:** `Card`
- **Calls:** `card_by_tcgplayer_id()`, `router.get()`
- **Called by:** see module reverse index / flow diagrams

### `by_cardmarket_id`
- **Kind:** function
- **File:** `backend/app/routes/cards/cards.py:108`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.get('/api/cards/cardmarket/{cardmarket_id}', response_model=Card)`
- **HTTP routes:** `router.get('/api/cards/cardmarket/{cardmarket_id}', response_model=Card)`
- **Parameters:**
  - `cardmarket_id`: `int`
- **Returns:** `Card`
- **Calls:** `card_by_cardmarket_id()`, `router.get()`
- **Called by:** see module reverse index / flow diagrams

### `collection`
- **Kind:** function
- **File:** `backend/app/routes/cards/cards.py:113`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.post('/api/cards/collection', response_model=CardCollection)`
- **HTTP routes:** `router.post('/api/cards/collection', response_model=CardCollection)`
- **Parameters:**
  - `body`: `CardCollectionRequest`
- **Returns:** `CardCollection`
- **Calls:** `collect_cards()`, `router.post()`
- **Called by:** see module reverse index / flow diagrams

### `by_set`
- **Kind:** function
- **File:** `backend/app/routes/cards/cards.py:118`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.get('/api/cards/{set_code}/{collector_number}', response_model=Card)`
- **HTTP routes:** `router.get('/api/cards/{set_code}/{collector_number}', response_model=Card)`
- **Parameters:**
  - `set_code`: `str`
  - `collector_number`: `str`
  - `lang`: `Annotated[str | None, Query(description="Idioma da impressão, como 'pt' ou 'ja'.")]` — optional default=None
- **Returns:** `Card`
- **Calls:** `Query()`, `card_by_set()`, `router.get()`
- **Called by:** see module reverse index / flow diagrams

### `by_id`
- **Kind:** function
- **File:** `backend/app/routes/cards/cards.py:127`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.get('/api/cards/{card_id}', response_model=Card)`
- **HTTP routes:** `router.get('/api/cards/{card_id}', response_model=Card)`
- **Parameters:**
  - `card_id`: `UUID`
- **Returns:** `Card`
- **Calls:** `card_by_id()`, `router.get()`, `str()`
- **Called by:** see module reverse index / flow diagrams
