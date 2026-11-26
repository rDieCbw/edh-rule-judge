from typing import Annotated

from fastapi import APIRouter, Query

from app.schemas.spellbook.common import SpellbookRoute
from app.schemas.spellbook.variants import PaginatedVariantList, Variant
from app.services.spellbook_variants import get_variant, list_variants

router = APIRouter(route_class=SpellbookRoute)


@router.get("/api/spellbook/variants", response_model=PaginatedVariantList)
def variants(
    q: Annotated[str | None, Query(description="Busca na sintaxe do Commander Spellbook.")] = None,
    limit: Annotated[int | None, Query(ge=1, description="Itens por página.")] = None,
    offset: Annotated[int | None, Query(ge=0, description="Índice inicial.")] = None,
    ordering: Annotated[str | None, Query(description="Campo de ordenação.")] = None,
    group_by_combo: Annotated[bool | None, Query(alias="groupByCombo", description="Agrupa por combo.")] = None,
    count: Annotated[bool | None, Query(description="Inclui o total de resultados.")] = None,
    variant: Annotated[str | None, Query(description="Filtra variantes do mesmo combo.")] = None,
) -> PaginatedVariantList:
    return list_variants(
        q=q,
        limit=limit,
        offset=offset,
        ordering=ordering,
        group_by_combo=group_by_combo,
        count=count,
        variant=variant,
    )


@router.get("/api/spellbook/variants/{variant_id}", response_model=Variant)
def variant(variant_id: str) -> Variant:
    return get_variant(variant_id)
