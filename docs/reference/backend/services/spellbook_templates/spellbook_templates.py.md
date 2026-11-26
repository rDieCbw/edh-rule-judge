# `backend/app/services/spellbook_templates/spellbook_templates.py`

Generated API reference. Symbols: **2**.

## Reverse call index (same-file)

- `model_validate` ← `get_template`, `list_templates`
- `spellbook_path` ← `get_template`
- `spellbook_request` ← `get_template`, `list_templates`

## Symbols

### `list_templates`
- **Kind:** function
- **File:** `backend/app/services/spellbook_templates/spellbook_templates.py:5`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `q`: `str | None` — optional default=None
  - `limit`: `int | None` — optional default=None
  - `offset`: `int | None` — optional default=None
  - `ordering`: `str | None` — optional default=None
  - `matches`: `list[str] | None` — optional default=None
  - `count`: `bool | None` — optional default=None
- **Returns:** `PaginatedTemplateDetailList`
- **Calls:** `PaginatedTemplateDetailList.model_validate()`, `spellbook_request()`
- **Called by:** see module reverse index / flow diagrams

### `get_template`
- **Kind:** function
- **File:** `backend/app/services/spellbook_templates/spellbook_templates.py:29`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `template_id`: `int`
- **Returns:** `TemplateDetail`
- **Calls:** `TemplateDetail.model_validate()`, `spellbook_path()`, `spellbook_request()`
- **Called by:** see module reverse index / flow diagrams
