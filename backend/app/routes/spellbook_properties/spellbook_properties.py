from typing import Annotated

from fastapi import APIRouter, Query

from app.schemas.spellbook.common import SpellbookRoute
from app.schemas.spellbook.misc import PaginatedWebsitePropertyList, WebsiteProperty
from app.services.spellbook_properties import get_property, list_properties

router = APIRouter(route_class=SpellbookRoute)


@router.get("/api/spellbook/properties", response_model=PaginatedWebsitePropertyList)
def properties(
    limit: Annotated[int | None, Query(ge=1)] = None,
    offset: Annotated[int | None, Query(ge=0)] = None,
    count: Annotated[bool | None, Query()] = None,
) -> PaginatedWebsitePropertyList:
    return list_properties(limit=limit, offset=offset, count=count)


@router.get("/api/spellbook/properties/{key}", response_model=WebsiteProperty)
def property_by_key(key: str) -> WebsiteProperty:
    return get_property(key)
