# `backend/app/routes/spellbook_variants/spellbook_variants.py`

Generated API reference. Symbols: **2**.

## Reverse call index (same-file)

- `Query` ← `variants`
- `get` ← `variant`, `variants`
- `get_variant` ← `variant`
- `list_variants` ← `variants`

## Symbols

### `variants`
- **Kind:** function
- **File:** `backend/app/routes/spellbook_variants/spellbook_variants.py:13`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.get('/api/spellbook/variants', response_model=PaginatedVariantList)`
- **HTTP routes:** `router.get('/api/spellbook/variants', response_model=PaginatedVariantList)`
- **Parameters:**
  - `q`: `Annotated[str | None, Query(description='Busca na sintaxe do Commander Spellbook.')]` — optional default=None
  - `limit`: `Annotated[int | None, Query(ge=1, description='Itens por página.')]` — optional default=None
  - `offset`: `Annotated[int | None, Query(ge=0, description='Índice inicial.')]` — optional default=None
  - `ordering`: `Annotated[str | None, Query(description='Campo de ordenação.')]` — optional default=None
  - `group_by_combo`: `Annotated[bool | None, Query(alias='groupByCombo', description='Agrupa por combo.')]` — optional default=None
  - `count`: `Annotated[bool | None, Query(description='Inclui o total de resultados.')]` — optional default=None
  - `variant`: `Annotated[str | None, Query(description='Filtra variantes do mesmo combo.')]` — optional default=None
- **Returns:** `PaginatedVariantList`
- **Calls:** `Query()`, `list_variants()`, `router.get()`
- **Called by:** see module reverse index / flow diagrams

### `variant`
- **Kind:** function
- **File:** `backend/app/routes/spellbook_variants/spellbook_variants.py:34`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `router.get('/api/spellbook/variants/{variant_id}', response_model=Variant)`
- **HTTP routes:** `router.get('/api/spellbook/variants/{variant_id}', response_model=Variant)`
- **Parameters:**
  - `variant_id`: `str`
- **Returns:** `Variant`
- **Calls:** `get_variant()`, `router.get()`
- **Called by:** see module reverse index / flow diagrams
