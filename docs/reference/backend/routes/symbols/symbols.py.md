# `backend/app/routes/symbols/symbols.py`

Generated API reference. Symbols: **2**.

## Reverse call index (same-file)

- `Query` ← `mana`
- `get` ← `mana`, `symbols`
- `list_symbols` ← `symbols`
- `parse_mana` ← `mana`

## Symbols

### `symbols`
- **Kind:** function
- **File:** `backend/app/routes/symbols/symbols.py:12`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.get('/api/symbols', response_model=CardSymbolList)`
- **HTTP routes:** `router.get('/api/symbols', response_model=CardSymbolList)`
- **Parameters:** *(none)*
- **Returns:** `CardSymbolList`
- **Calls:** `list_symbols()`, `router.get()`
- **Called by:** see module reverse index / flow diagrams

### `mana`
- **Kind:** function
- **File:** `backend/app/routes/symbols/symbols.py:17`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.get('/api/symbols/parse-mana', response_model=ManaCost)`
- **HTTP routes:** `router.get('/api/symbols/parse-mana', response_model=ManaCost)`
- **Parameters:**
  - `cost`: `Annotated[str, Query(min_length=1, description='Custo no formato do Scryfall, como {2}{U}{U}.')]`
- **Returns:** `ManaCost`
- **Calls:** `Query()`, `parse_mana()`, `router.get()`
- **Called by:** see module reverse index / flow diagrams
