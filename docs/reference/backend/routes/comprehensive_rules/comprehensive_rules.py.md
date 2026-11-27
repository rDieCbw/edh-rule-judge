# `backend/app/routes/comprehensive_rules/comprehensive_rules.py`

Generated API reference. Symbols: **5**.

## Reverse call index (same-file)

- `ensure_graph_matches_snapshot` ← `comprehensive_rules_graph`
- `get` ← `comprehensive_rule`, `comprehensive_rules_document`, `comprehensive_rules_graph`, `comprehensive_rules_metadata`, `comprehensive_rules_sections`
- `get_document` ← `comprehensive_rules_document`
- `get_metadata` ← `comprehensive_rules_metadata`
- `get_rule` ← `comprehensive_rule`
- `get_rules_graph` ← `comprehensive_rules_graph`
- `list_sections` ← `comprehensive_rules_sections`

## Symbols

### `comprehensive_rules_metadata`
- **Kind:** function
- **File:** `backend/app/routes/comprehensive_rules/comprehensive_rules.py:25`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.get('/api/rules/comprehensive/metadata', response_model=ComprehensiveRulesMetadata)`
- **HTTP routes:** `router.get('/api/rules/comprehensive/metadata', response_model=ComprehensiveRulesMetadata)`
- **Parameters:** *(none)*
- **Returns:** `ComprehensiveRulesMetadata`
- **Calls:** `get_metadata()`, `router.get()`
- **Called by:** see module reverse index / flow diagrams

### `comprehensive_rules_document`
- **Kind:** function
- **File:** `backend/app/routes/comprehensive_rules/comprehensive_rules.py:30`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.get('/api/rules/comprehensive', response_model=ComprehensiveRulesDocument)`
- **HTTP routes:** `router.get('/api/rules/comprehensive', response_model=ComprehensiveRulesDocument)`
- **Parameters:** *(none)*
- **Returns:** `ComprehensiveRulesDocument`
- **Calls:** `get_document()`, `router.get()`
- **Called by:** see module reverse index / flow diagrams

### `comprehensive_rules_graph`
- **Kind:** function
- **File:** `backend/app/routes/comprehensive_rules/comprehensive_rules.py:38`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.get('/api/rules/comprehensive/graph', response_model=RulesGraphDocument)`
- **HTTP routes:** `router.get('/api/rules/comprehensive/graph', response_model=RulesGraphDocument)`
- **Parameters:** *(none)*
- **Returns:** `RulesGraphDocument`
- **Calls:** `ensure_graph_matches_snapshot()`, `get_rules_graph()`, `router.get()`
- **Called by:** see module reverse index / flow diagrams

### `comprehensive_rules_sections`
- **Kind:** function
- **File:** `backend/app/routes/comprehensive_rules/comprehensive_rules.py:45`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.get('/api/rules/comprehensive/sections', response_model=list[RulesSection])`
- **HTTP routes:** `router.get('/api/rules/comprehensive/sections', response_model=list[RulesSection])`
- **Parameters:** *(none)*
- **Returns:** `list[RulesSection]`
- **Calls:** `list_sections()`, `router.get()`
- **Called by:** see module reverse index / flow diagrams

### `comprehensive_rule`
- **Kind:** function
- **File:** `backend/app/routes/comprehensive_rules/comprehensive_rules.py:50`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.get('/api/rules/comprehensive/rules/{rule_id}', response_model=RuleEntry)`
- **HTTP routes:** `router.get('/api/rules/comprehensive/rules/{rule_id}', response_model=RuleEntry)`
- **Parameters:**
  - `rule_id`: `str`
- **Returns:** `RuleEntry`
- **Calls:** `get_rule()`, `router.get()`
- **Called by:** see module reverse index / flow diagrams
