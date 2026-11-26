# `backend/app/routes/spellbook_templates/spellbook_templates.py`

Generated API reference. Symbols: **2**.

## Reverse call index (same-file)

- `Query` ← `templates`
- `get` ← `template`, `templates`
- `get_template` ← `template`
- `list_templates` ← `templates`

## Symbols

### `templates`
- **Kind:** function
- **File:** `backend/app/routes/spellbook_templates/spellbook_templates.py:13`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.get('/api/spellbook/templates', response_model=PaginatedTemplateDetailList)`
- **HTTP routes:** `router.get('/api/spellbook/templates', response_model=PaginatedTemplateDetailList)`
- **Parameters:**
  - `q`: `Annotated[str | None, Query()]` — optional default=None
  - `limit`: `Annotated[int | None, Query(ge=1)]` — optional default=None
  - `offset`: `Annotated[int | None, Query(ge=0)]` — optional default=None
  - `ordering`: `Annotated[str | None, Query()]` — optional default=None
  - `matches`: `Annotated[list[str] | None, Query(description='Cartas que o template cobre.')]` — optional default=None
  - `count`: `Annotated[bool | None, Query()]` — optional default=None
- **Returns:** `PaginatedTemplateDetailList`
- **Calls:** `Query()`, `list_templates()`, `router.get()`
- **Called by:** see module reverse index / flow diagrams

### `template`
- **Kind:** function
- **File:** `backend/app/routes/spellbook_templates/spellbook_templates.py:32`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.get('/api/spellbook/templates/{template_id}', response_model=TemplateDetail)`
- **HTTP routes:** `router.get('/api/spellbook/templates/{template_id}', response_model=TemplateDetail)`
- **Parameters:**
  - `template_id`: `int`
- **Returns:** `TemplateDetail`
- **Calls:** `get_template()`, `router.get()`
- **Called by:** see module reverse index / flow diagrams
