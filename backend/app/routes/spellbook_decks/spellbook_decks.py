from typing import Annotated

from fastapi import APIRouter, Body, Query

from app.schemas.spellbook.common import SpellbookRoute
from app.schemas.spellbook.decks import Deck, DeckRequest, EstimateBracketResult, FindMyCombosPage
from app.schemas.spellbook.misc import QueryExplanation
from app.services.spellbook_decks import (
    card_list_from_text as fetch_card_list_from_text,
)
from app.services.spellbook_decks import (
    card_list_from_url as fetch_card_list_from_url,
)
from app.services.spellbook_decks import (
    estimate_bracket as fetch_estimate_bracket,
)
from app.services.spellbook_decks import (
    explain_query as fetch_explain_query,
)
from app.services.spellbook_decks import (
    find_my_combos as fetch_find_my_combos,
)

router = APIRouter(route_class=SpellbookRoute)


@router.post("/api/spellbook/find-my-combos", response_model=FindMyCombosPage)
def find_combos(
    deck: DeckRequest,
    q: Annotated[str | None, Query()] = None,
    limit: Annotated[int | None, Query(ge=1)] = None,
    offset: Annotated[int | None, Query(ge=0)] = None,
    ordering: Annotated[str | None, Query()] = None,
    group_by_combo: Annotated[bool | None, Query(alias="groupByCombo")] = None,
    count: Annotated[bool | None, Query()] = None,
    variant: Annotated[str | None, Query()] = None,
) -> FindMyCombosPage:
    # O deck vai no corpo. q filtra os combos encontrados.
    return fetch_find_my_combos(
        deck,
        q=q,
        limit=limit,
        offset=offset,
        ordering=ordering,
        group_by_combo=group_by_combo,
        count=count,
        variant=variant,
    )


@router.post("/api/spellbook/estimate-bracket", response_model=EstimateBracketResult)
def bracket(
    deck: DeckRequest,
    unknown_commanders: Annotated[
        bool | None,
        Query(alias="unknownCommanders", description="Lista vazia de commanders conta como desconhecida."),
    ] = None,
) -> EstimateBracketResult:
    return fetch_estimate_bracket(deck, unknown_commanders=unknown_commanders)


@router.get("/api/spellbook/explain-query", response_model=QueryExplanation)
def explain(
    q: Annotated[str, Query(min_length=1, description="Query do syntax guide para explicar.")],
) -> QueryExplanation:
    return fetch_explain_query(q)


@router.get("/api/spellbook/card-list-from-url", response_model=Deck)
def from_url(
    url: Annotated[str, Query(min_length=1, description="URL de lista de cartas suportada pelo Spellbook.")],
) -> Deck:
    return fetch_card_list_from_url(url)


@router.post("/api/spellbook/card-list-from-text", response_model=Deck)
def from_text(
    text: Annotated[str, Body(media_type="text/plain", description="Uma carta por linha.")],
) -> Deck:
    return fetch_card_list_from_text(text)
