from typing import Annotated

from fastapi import APIRouter, Query

from app.schemas.spellbook.cards import PaginatedCardDetailList, SpellbookCardDetail
from app.schemas.spellbook.common import SpellbookRoute
from app.services.spellbook_cards import get_card, list_cards

router = APIRouter(route_class=SpellbookRoute)


@router.get("/api/spellbook/cards", response_model=PaginatedCardDetailList)
def cards(
    q: Annotated[str | None, Query(description="Busca de cartas no Spellbook.")] = None,
    limit: Annotated[int | None, Query(ge=1)] = None,
    offset: Annotated[int | None, Query(ge=0)] = None,
    ordering: Annotated[str | None, Query()] = None,
    curated: Annotated[bool | None, Query(description="Só cartas curadas.")] = None,
    matched_by: Annotated[list[str] | None, Query(alias="matchedBy")] = None,
    count: Annotated[bool | None, Query()] = None,
) -> PaginatedCardDetailList:
    return list_cards(
        q=q,
        limit=limit,
        offset=offset,
        ordering=ordering,
        curated=curated,
        matched_by=matched_by,
        count=count,
    )


@router.get("/api/spellbook/cards/{card_id}", response_model=SpellbookCardDetail)
def card(card_id: str) -> SpellbookCardDetail:
    # Número curado ou Oracle ID do Scryfall.
    return get_card(card_id)
