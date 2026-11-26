# `backend/app/mcp/tools_rules.py`

Generated API reference. Symbols: **2**.

## Reverse call index (same-file)

- `get_document` ← `get_rules_document`
- `get_rule` ← `get_rule_by_id`
- `log_tool_call` ← `get_rule_by_id`, `get_rules_document`
- `tool` ← `get_rule_by_id`, `get_rules_document`

## Symbols

### `get_rules_document`
- **Kind:** function
- **File:** `backend/app/mcp/tools_rules.py:11`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `mcp.tool()`, `log_tool_call('get_rules_document')`
- **MCP tools:** `mcp.tool()`
- **Parameters:** *(none)*
- **Returns:** `ComprehensiveRulesDocument`
- **Calls:** `get_document()`, `log_tool_call()`, `mcp.tool()`
- **Called by:** see module reverse index / flow diagrams

### `get_rule_by_id`
- **Kind:** function
- **File:** `backend/app/mcp/tools_rules.py:18`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `mcp.tool()`, `log_tool_call('get_rule_by_id')`
- **MCP tools:** `mcp.tool()`
- **Parameters:**
  - `rule_id`: `str`
- **Returns:** `RuleEntry`
- **Calls:** `get_rule()`, `log_tool_call()`, `mcp.tool()`
- **Called by:** see module reverse index / flow diagrams
