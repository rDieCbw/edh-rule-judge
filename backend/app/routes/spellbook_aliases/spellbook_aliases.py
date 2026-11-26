from typing import Annotated

from fastapi import APIRouter, Query

from app.schemas.spellbook.common import SpellbookRoute
from app.schemas.spellbook.misc import PaginatedVariantAliasList, VariantAlias
from app.services.spellbook_aliases import get_alias, list_aliases

router = APIRouter(route_class=SpellbookRoute)


@router.get("/api/spellbook/variant-aliases", response_model=PaginatedVariantAliasList)
def aliases(
    limit: Annotated[int | None, Query(ge=1)] = None,
    offset: Annotated[int | None, Query(ge=0)] = None,
    count: Annotated[bool | None, Query()] = None,
) -> PaginatedVariantAliasList:
    return list_aliases(limit=limit, offset=offset, count=count)


@router.get("/api/spellbook/variant-aliases/{alias_id}", response_model=VariantAlias)
def alias(alias_id: str) -> VariantAlias:
    return get_alias(alias_id)
