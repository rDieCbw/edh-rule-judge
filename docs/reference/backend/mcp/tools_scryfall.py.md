# `backend/app/mcp/tools_scryfall.py`

Generated API reference. Symbols: **4**.

## Reverse call index (same-file)

- `ToolError` ← `get_card_by_name`
- `card_by_id` ← `get_card`
- `log_tool_call` ← `get_card`, `get_card_by_name`, `get_card_rulings`, `search_cards`
- `named_card` ← `get_card_by_name`
- `rulings_by_card_id` ← `get_card_rulings`
- `search_cards` ← `search_cards`
- `tool` ← `get_card`, `get_card_by_name`, `get_card_rulings`, `search_cards`

## Symbols

### `search_cards`
- **Kind:** function
- **File:** `backend/app/mcp/tools_scryfall.py:15`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `mcp.tool()`, `log_tool_call('search_cards')`
- **MCP tools:** `mcp.tool()`
- **Parameters:**
  - `query`: `str`
  - `page`: `int | None` — optional default=None
- **Returns:** `CardList`
- **Calls:** `cards_service.search_cards()`, `log_tool_call()`, `mcp.tool()`
- **Called by:** `search_cards`

### `get_card`
- **Kind:** function
- **File:** `backend/app/mcp/tools_scryfall.py:22`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `mcp.tool()`, `log_tool_call('get_card')`
- **MCP tools:** `mcp.tool()`
- **Parameters:**
  - `card_id`: `str`
- **Returns:** `Card`
- **Calls:** `cards_service.card_by_id()`, `log_tool_call()`, `mcp.tool()`
- **Called by:** see module reverse index / flow diagrams

### `get_card_rulings`
- **Kind:** function
- **File:** `backend/app/mcp/tools_scryfall.py:29`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `mcp.tool()`, `log_tool_call('get_card_rulings')`
- **MCP tools:** `mcp.tool()`
- **Parameters:**
  - `card_id`: `str`
- **Returns:** `RulingList`
- **Calls:** `log_tool_call()`, `mcp.tool()`, `rulings_service.rulings_by_card_id()`
- **Called by:** see module reverse index / flow diagrams

### `get_card_by_name`
- **Kind:** function
- **File:** `backend/app/mcp/tools_scryfall.py:36`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `mcp.tool()`, `log_tool_call('get_card_by_name')`
- **MCP tools:** `mcp.tool()`
- **Parameters:**
  - `exact`: `str | None` — optional default=None
  - `fuzzy`: `str | None` — optional default=None
  - `set_code`: `str | None` — optional default=None
- **Returns:** `Card`
- **Calls:** `ToolError()`, `cards_service.named_card()`, `log_tool_call()`, `mcp.tool()`
- **Called by:** see module reverse index / flow diagrams
