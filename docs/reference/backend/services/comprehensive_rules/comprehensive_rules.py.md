# `backend/app/services/comprehensive_rules/comprehensive_rules.py`

Generated API reference. Symbols: **9**.

## Reverse call index (same-file)

- `FileNotFoundError` ← `_load_cached`
- `HTTPException` ← `get_rule`
- `_CachedRules` ← `_load_cached`
- `_load_cached` ← `get_document`, `get_metadata`, `get_rule`, `list_sections`
- `cache_clear` ← `reload_document`
- `get` ← `get_rule`
- `is_file` ← `_load_cached`
- `list` ← `list_sections`
- `loads` ← `_load_cached`
- `lru_cache` ← `_load_cached`
- `model_validate` ← `_load_cached`
- `read_text` ← `_load_cached`
- `reload_document` ← `set_snapshot_path`
- `snapshot_path` ← `_load_cached`

## Symbols

### `_CachedRules`
- **Kind:** class
- **File:** `backend/app/services/comprehensive_rules/comprehensive_rules.py:23`
- **Export:** no
- **Visibility:** private
- **Decorators:** `dataclass(frozen=True)`
- **Called by:** `_load_cached`

### `snapshot_path`
- **Kind:** function
- **File:** `backend/app/services/comprehensive_rules/comprehensive_rules.py:28`
- **Export:** yes
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `Path`
- **Calls:** *(none in body)*
- **Called by:** `_load_cached`

### `set_snapshot_path`
- **Kind:** function
- **File:** `backend/app/services/comprehensive_rules/comprehensive_rules.py:32`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `path`: `Path | None`
- **Returns:** `None`
- **Calls:** `reload_document()`
- **Called by:** see module reverse index / flow diagrams

### `_load_cached`
- **Kind:** function
- **File:** `backend/app/services/comprehensive_rules/comprehensive_rules.py:40`
- **Export:** no
- **Visibility:** private
- **Decorators:** `lru_cache(maxsize=1)`
- **Parameters:** *(none)*
- **Returns:** `_CachedRules`
- **Calls:** `ComprehensiveRulesDocument.model_validate()`, `FileNotFoundError()`, `_CachedRules()`, `json.loads()`, `lru_cache()`, `path.is_file()`, `path.read_text()`, `snapshot_path()`
- **Called by:** `get_document`, `get_metadata`, `get_rule`, `list_sections`

### `get_document`
- **Kind:** function
- **File:** `backend/app/services/comprehensive_rules/comprehensive_rules.py:53`
- **Export:** yes
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `ComprehensiveRulesDocument`
- **Calls:** `_load_cached()`
- **Called by:** see module reverse index / flow diagrams

### `get_metadata`
- **Kind:** function
- **File:** `backend/app/services/comprehensive_rules/comprehensive_rules.py:57`
- **Export:** yes
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `ComprehensiveRulesMetadata`
- **Calls:** `_load_cached()`
- **Called by:** see module reverse index / flow diagrams

### `list_sections`
- **Kind:** function
- **File:** `backend/app/services/comprehensive_rules/comprehensive_rules.py:61`
- **Export:** yes
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `list[RulesSection]`
- **Calls:** `_load_cached()`, `list()`
- **Called by:** see module reverse index / flow diagrams

### `get_rule`
- **Kind:** function
- **File:** `backend/app/services/comprehensive_rules/comprehensive_rules.py:65`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `rule_id`: `str`
- **Returns:** `RuleEntry`
- **Calls:** `HTTPException()`, `_load_cached()`, `_load_cached().by_id.get()`
- **Called by:** see module reverse index / flow diagrams

### `reload_document`
- **Kind:** function
- **File:** `backend/app/services/comprehensive_rules/comprehensive_rules.py:72`
- **Export:** yes
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `None`
- **Calls:** `_load_cached.cache_clear()`
- **Called by:** `set_snapshot_path`
