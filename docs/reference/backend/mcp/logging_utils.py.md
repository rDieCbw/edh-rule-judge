# `backend/app/mcp/logging_utils.py`

Generated API reference. Symbols: **4**.

## Reverse call index (same-file)

- `ToolError` ← `decorator`, `log_tool_call`, `sync_wrapper`
- `_http_detail` ← `decorator`, `log_tool_call`, `sync_wrapper`
- `exception` ← `decorator`, `log_tool_call`, `sync_wrapper`
- `fn` ← `decorator`, `log_tool_call`, `sync_wrapper`
- `info` ← `decorator`, `log_tool_call`, `sync_wrapper`
- `isinstance` ← `_http_detail`
- `keys` ← `decorator`, `log_tool_call`, `sync_wrapper`
- `perf_counter` ← `decorator`, `log_tool_call`, `sync_wrapper`
- `sorted` ← `decorator`, `log_tool_call`, `sync_wrapper`
- `str` ← `_http_detail`
- `wraps` ← `decorator`, `log_tool_call`, `sync_wrapper`

## Symbols

### `log_tool_call`
- **Kind:** function
- **File:** `backend/app/mcp/logging_utils.py:19`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `tool_name`: `str`
- **Returns:** `Callable[[F], F]`
- **Calls:** `ToolError()`, `_http_detail()`, `fn()`, `kwargs.keys()`, `logger.exception()`, `logger.info()`, `sorted()`, `time.perf_counter()`, `wraps()`
- **Called by:** see module reverse index / flow diagrams

### `decorator`
- **Kind:** function
- **File:** `backend/app/mcp/logging_utils.py:22`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `fn`: `F`
- **Returns:** `F`
- **Calls:** `ToolError()`, `_http_detail()`, `fn()`, `kwargs.keys()`, `logger.exception()`, `logger.info()`, `sorted()`, `time.perf_counter()`, `wraps()`
- **Called by:** see module reverse index / flow diagrams

### `sync_wrapper`
- **Kind:** function
- **File:** `backend/app/mcp/logging_utils.py:24`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `wraps(fn)`
- **Parameters:**
  - `*args`: `Any` — optional
  - `**kwargs`: `Any` — optional
- **Returns:** `Any`
- **Calls:** `ToolError()`, `_http_detail()`, `fn()`, `kwargs.keys()`, `logger.exception()`, `logger.info()`, `sorted()`, `time.perf_counter()`, `wraps()`
- **Called by:** see module reverse index / flow diagrams

### `_http_detail`
- **Kind:** function
- **File:** `backend/app/mcp/logging_utils.py:72`
- **Export:** no
- **Visibility:** private
- **Parameters:**
  - `exc`: `HTTPException`
- **Returns:** `str`
- **Calls:** `isinstance()`, `str()`
- **Called by:** `decorator`, `log_tool_call`, `sync_wrapper`
