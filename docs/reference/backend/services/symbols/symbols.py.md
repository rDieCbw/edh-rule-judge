# `backend/app/services/symbols/symbols.py`

Generated API reference. Symbols: **2**.

## Reverse call index (same-file)

- `model_validate` ← `list_symbols`, `parse_mana`
- `scryfall_request` ← `list_symbols`, `parse_mana`

## Symbols

### `list_symbols`
- **Kind:** function
- **File:** `backend/app/services/symbols/symbols.py:5`
- **Export:** yes
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `CardSymbolList`
- **Calls:** `CardSymbolList.model_validate()`, `scryfall_request()`
- **Called by:** see module reverse index / flow diagrams

### `parse_mana`
- **Kind:** function
- **File:** `backend/app/services/symbols/symbols.py:11`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `cost`: `str`
- **Returns:** `ManaCost`
- **Calls:** `ManaCost.model_validate()`, `scryfall_request()`
- **Called by:** see module reverse index / flow diagrams
