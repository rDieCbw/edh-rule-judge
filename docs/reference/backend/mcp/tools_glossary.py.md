# `backend/app/mcp/tools_glossary.py`

Generated API reference. Symbols: **2**.

## Reverse call index (same-file)

- `CatalogName` ← `get_catalog`
- `ToolError` ← `get_catalog`
- `get_catalog_service` ← `get_catalog`
- `join` ← `get_catalog`
- `log_tool_call` ← `get_catalog`, `lookup_glossary`
- `lookup_glossary_service` ← `lookup_glossary`
- `replace` ← `get_catalog`
- `tool` ← `get_catalog`, `lookup_glossary`

## Symbols

### `lookup_glossary`
- **Kind:** function
- **File:** `backend/app/mcp/tools_glossary.py:13`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `mcp.tool()`, `log_tool_call('lookup_glossary')`
- **MCP tools:** `mcp.tool()`
- **Parameters:**
  - `term`: `str`
  - `language`: `str | None` — optional default=None
- **Returns:** `GlossaryLookupResult`
- **Calls:** `log_tool_call()`, `lookup_glossary_service()`, `mcp.tool()`
- **Called by:** see module reverse index / flow diagrams

### `get_catalog`
- **Kind:** function
- **File:** `backend/app/mcp/tools_glossary.py:23`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `mcp.tool()`, `log_tool_call('get_catalog')`
- **MCP tools:** `mcp.tool()`
- **Parameters:**
  - `name`: `str`
- **Returns:** `Catalog`
- **Calls:** `', '.join()`, `CatalogName()`, `ToolError()`, `get_catalog_service()`, `log_tool_call()`, `mcp.tool()`, `name.replace()`
- **Called by:** see module reverse index / flow diagrams
