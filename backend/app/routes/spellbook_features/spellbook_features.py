from typing import Annotated

from fastapi import APIRouter, Query

from app.schemas.spellbook.common import SpellbookRoute
from app.schemas.spellbook.features import Feature, PaginatedFeatureList
from app.services.spellbook_features import get_feature, list_features

router = APIRouter(route_class=SpellbookRoute)


@router.get("/api/spellbook/features", response_model=PaginatedFeatureList)
def features(
    q: Annotated[str | None, Query()] = None,
    limit: Annotated[int | None, Query(ge=1)] = None,
    offset: Annotated[int | None, Query(ge=0)] = None,
    cards: Annotated[list[int] | None, Query(description="Números de cartas que produzem a feature.")] = None,
    status: Annotated[list[str] | None, Query()] = None,
    count: Annotated[bool | None, Query()] = None,
) -> PaginatedFeatureList:
    return list_features(q=q, limit=limit, offset=offset, cards=cards, status=status, count=count)


@router.get("/api/spellbook/features/{feature_id}", response_model=Feature)
def feature(feature_id: int) -> Feature:
    return get_feature(feature_id)
