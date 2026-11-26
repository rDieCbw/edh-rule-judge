# `backend/app/mcp/tools_spellbook.py`

Generated API reference. Symbols: **3**.

## Reverse call index (same-file)

- `DeckRequest` ← `find_combos_for_cards`
- `find_my_combos` ← `find_combos_for_cards`
- `get_variant` ← `get_combo`
- `list_variants` ← `search_combos`
- `log_tool_call` ← `find_combos_for_cards`, `get_combo`, `search_combos`
- `tool` ← `find_combos_for_cards`, `get_combo`, `search_combos`

## Symbols

### `search_combos`
- **Kind:** function
- **File:** `backend/app/mcp/tools_spellbook.py:13`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `mcp.tool()`, `log_tool_call('search_combos')`
- **MCP tools:** `mcp.tool()`
- **Parameters:**
  - `q`: `str | None` — optional default=None
  - `limit`: `int | None` — optional default=None
  - `offset`: `int | None` — optional default=None
- **Returns:** `PaginatedVariantList`
- **Calls:** `log_tool_call()`, `mcp.tool()`, `variants_service.list_variants()`
- **Called by:** see module reverse index / flow diagrams

### `get_combo`
- **Kind:** function
- **File:** `backend/app/mcp/tools_spellbook.py:24`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `mcp.tool()`, `log_tool_call('get_combo')`
- **MCP tools:** `mcp.tool()`
- **Parameters:**
  - `variant_id`: `str`
- **Returns:** `Variant`
- **Calls:** `log_tool_call()`, `mcp.tool()`, `variants_service.get_variant()`
- **Called by:** see module reverse index / flow diagrams

### `find_combos_for_cards`
- **Kind:** function
- **File:** `backend/app/mcp/tools_spellbook.py:31`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `mcp.tool()`, `log_tool_call('find_combos_for_cards')`
- **MCP tools:** `mcp.tool()`
- **Parameters:**
  - `main`: `list[CardInDeck]`
  - `commanders`: `list[CardInDeck] | None` — optional default=None
  - `q`: `str | None` — optional default=None
  - `limit`: `int | None` — optional default=None
  - `offset`: `int | None` — optional default=None
- **Returns:** `FindMyCombosPage`
- **Calls:** `DeckRequest()`, `decks_service.find_my_combos()`, `log_tool_call()`, `mcp.tool()`
- **Called by:** see module reverse index / flow diagrams
