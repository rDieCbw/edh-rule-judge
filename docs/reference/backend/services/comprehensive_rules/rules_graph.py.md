# `backend/app/services/comprehensive_rules/rules_graph.py`

Generated API reference. Symbols: **14**.

## Reverse call index (same-file)

- `HTTPException` ← `get_rules_graph`
- `RulesGraphDocument` ← `build_rules_graph`
- `RulesGraphNode` ← `build_rules_graph`
- `_build_keyword_index` ← `build_rules_graph`
- `_layer_for` ← `build_rules_graph`
- `_load_graph` ← `get_rules_graph`
- `_override_refs_same_sentence` ← `build_rules_graph`
- `add` ← `add_edge`, `build_rules_graph`
- `add_edge` ← `build_rules_graph`
- `any` ← `_override_refs_same_sentence`
- `append` ← `_build_keyword_index`, `_override_refs_same_sentence`, `add_edge`, `build_rules_graph`
- `build_rules_graph` ← `_load_graph`, `write_rules_graph`
- `cache_clear` ← `reload_graph`
- `classify_node_kind` ← `build_rules_graph`
- `classify_rule_granularity` ← `add_edge`, `build_rules_graph`
- `dumps` ← `write_rules_graph`
- `finditer` ← `_override_refs_same_sentence`
- `fromkeys` ← `_build_keyword_index`
- `fullmatch` ← `classify_node_kind`, `classify_rule_granularity`
- `get` ← `_build_keyword_index`, `ensure_graph_matches_snapshot`
- `get_document` ← `build_rules_graph`, `ensure_graph_matches_snapshot`
- `get_rules_graph` ← `ensure_graph_matches_snapshot`
- `graph_path` ← `_load_graph`, `ensure_graph_matches_snapshot`
- `group` ← `_override_refs_same_sentence`
- `is_file` ← `_build_keyword_index`, `_load_graph`, `ensure_graph_matches_snapshot`
- `isinstance` ← `_build_keyword_index`, `ensure_graph_matches_snapshot`
- `join` ← `_override_refs_same_sentence`
- `len` ← `ensure_graph_matches_snapshot`
- `list` ← `_build_keyword_index`, `build_rules_graph`
- `loads` ← `_build_keyword_index`, `_load_graph`, `ensure_graph_matches_snapshot`
- `lower` ← `_build_keyword_index`, `_override_refs_same_sentence`
- `lru_cache` ← `_load_graph`
- `mkdir` ← `write_rules_graph`
- `model_dump` ← `write_rules_graph`
- `model_validate` ← `_load_graph`, `add_edge`, `build_rules_graph`, `ensure_graph_matches_snapshot`
- `read_text` ← `_build_keyword_index`, `_load_graph`, `ensure_graph_matches_snapshot`
- `reload_graph` ← `set_graph_path`, `write_rules_graph`
- `set` ← `build_rules_graph`
- `setdefault` ← `_build_keyword_index`
- `split` ← `_override_refs_same_sentence`
- `startswith` ← `_layer_for`
- `strip` ← `_build_keyword_index`, `classify_node_kind`, `classify_rule_granularity`
- `values` ← `_build_keyword_index`
- `write_rules_graph` ← `ensure_graph_matches_snapshot`
- `write_text` ← `write_rules_graph`

## Symbols

### `graph_path`
- **Kind:** function
- **File:** `backend/app/services/comprehensive_rules/rules_graph.py:41`
- **Export:** yes
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `Path`
- **Calls:** *(none in body)*
- **Called by:** `_load_graph`, `ensure_graph_matches_snapshot`

### `set_graph_path`
- **Kind:** function
- **File:** `backend/app/services/comprehensive_rules/rules_graph.py:45`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `path`: `Path | None`
- **Returns:** `None`
- **Calls:** `reload_graph()`
- **Called by:** see module reverse index / flow diagrams

### `classify_rule_granularity`
- **Kind:** function
- **File:** `backend/app/services/comprehensive_rules/rules_graph.py:51`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `rule_id`: `str`
- **Returns:** `EdgeGranularity`
- **Calls:** `re.fullmatch()`, `rule_id.strip()`
- **Called by:** `add_edge`, `build_rules_graph`

### `classify_node_kind`
- **Kind:** function
- **File:** `backend/app/services/comprehensive_rules/rules_graph.py:56`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `rule_id`: `str`
- **Returns:** `str`
- **Calls:** `re.fullmatch()`, `rule_id.strip()`
- **Called by:** `build_rules_graph`

### `build_rules_graph`
- **Kind:** function
- **File:** `backend/app/services/comprehensive_rules/rules_graph.py:68`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `document`: `ComprehensiveRulesDocument | None` — optional default=None
  - `glossary_path`: `Path | None` — optional default=None
- **Returns:** `RulesGraphDocument`
- **Calls:** `RulesGraphDocument()`, `RulesGraphEdge.model_validate()`, `RulesGraphNode()`, `_build_keyword_index()`, `_layer_for()`, `_override_refs_same_sentence()`, `add_edge()`, `classify_node_kind()`, `classify_rule_granularity()`, `edge_keys.add()`, `edges.append()`, `get_document()`, `list()`, `nodes.append()`, `set()`
- **Called by:** `_load_graph`, `write_rules_graph`

### `add_edge`
- **Kind:** function
- **File:** `backend/app/services/comprehensive_rules/rules_graph.py:79`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `from_ref`: `str`
  - `to_ref`: `str`
  - `edge_type`: `str`
  - `condition`: `str | None` — optional default=None
  - `granularity`: `EdgeGranularity | None` — optional default=None
- **Returns:** `None`
- **Calls:** `RulesGraphEdge.model_validate()`, `classify_rule_granularity()`, `edge_keys.add()`, `edges.append()`
- **Called by:** `build_rules_graph`

### `write_rules_graph`
- **Kind:** function
- **File:** `backend/app/services/comprehensive_rules/rules_graph.py:155`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `path`: `Path | None` — optional default=None
  - `document`: `ComprehensiveRulesDocument | None` — optional default=None
- **Returns:** `Path`
- **Calls:** `build_rules_graph()`, `graph.model_dump()`, `json.dumps()`, `out.parent.mkdir()`, `out.write_text()`, `reload_graph()`
- **Called by:** `ensure_graph_matches_snapshot`

### `_load_graph`
- **Kind:** function
- **File:** `backend/app/services/comprehensive_rules/rules_graph.py:169`
- **Export:** no
- **Visibility:** private
- **Decorators:** `lru_cache(maxsize=1)`
- **Parameters:** *(none)*
- **Returns:** `RulesGraphDocument`
- **Calls:** `RulesGraphDocument.model_validate()`, `build_rules_graph()`, `graph_path()`, `json.loads()`, `lru_cache()`, `path.is_file()`, `path.read_text()`
- **Called by:** `get_rules_graph`

### `get_rules_graph`
- **Kind:** function
- **File:** `backend/app/services/comprehensive_rules/rules_graph.py:177`
- **Export:** yes
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `RulesGraphDocument`
- **Calls:** `HTTPException()`, `_load_graph()`
- **Called by:** `ensure_graph_matches_snapshot`

### `reload_graph`
- **Kind:** function
- **File:** `backend/app/services/comprehensive_rules/rules_graph.py:187`
- **Export:** yes
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `None`
- **Calls:** `_load_graph.cache_clear()`
- **Called by:** `set_graph_path`, `write_rules_graph`

### `_layer_for`
- **Kind:** function
- **File:** `backend/app/services/comprehensive_rules/rules_graph.py:191`
- **Export:** no
- **Visibility:** private
- **Parameters:**
  - `rule_id`: `str`
- **Returns:** `str | None`
- **Calls:** `rule_id.startswith()`
- **Called by:** `build_rules_graph`

### `_override_refs_same_sentence`
- **Kind:** function
- **File:** `backend/app/services/comprehensive_rules/rules_graph.py:197`
- **Export:** no
- **Visibility:** private
- **Parameters:**
  - `rule`: `RuleEntry`
- **Returns:** `list[str]`
- **Calls:** `' '.join()`, `_RULE_ID_IN_TEXT.finditer()`, `_SENTENCE_SPLIT.split()`, `any()`, `found.append()`, `match.group()`, `sentence.lower()`
- **Called by:** `build_rules_graph`

### `_build_keyword_index`
- **Kind:** function
- **File:** `backend/app/services/comprehensive_rules/rules_graph.py:212`
- **Export:** no
- **Visibility:** private
- **Parameters:**
  - `glossary_path`: `Path`
- **Returns:** `dict[str, list[str]]`
- **Calls:** `alias.strip()`, `alias.strip().lower()`, `canonical.strip()`, `canonical.strip().lower()`, `dict.fromkeys()`, `entry.get()`, `existing.append()`, `glossary_path.is_file()`, `glossary_path.read_text()`, `index.setdefault()`, `isinstance()`, `json.loads()`, `keys.append()`, `list()`, `locale.get()`, `locales.values()`, `payload.get()`, `rid.strip()`, `rule_ids.append()`, `term.strip()`, `term.strip().lower()`
- **Called by:** `build_rules_graph`

### `ensure_graph_matches_snapshot`
- **Kind:** function
- **File:** `backend/app/services/comprehensive_rules/rules_graph.py:260`
- **Export:** yes
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `RulesGraphDocument`
- **Calls:** `RulesGraphDocument.model_validate()`, `get_document()`, `get_rules_graph()`, `graph_path()`, `isinstance()`, `json.loads()`, `len()`, `path.is_file()`, `path.read_text()`, `raw.get()`, `write_rules_graph()`
- **Called by:** see module reverse index / flow diagrams
