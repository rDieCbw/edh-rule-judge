from app.schemas.spellbook.decks import Deck, DeckRequest, EstimateBracketResult, FindMyCombosPage
from app.schemas.spellbook.misc import QueryExplanation
from app.services.spellbook_client import spellbook_request
from app.services.spellbook_variants.spellbook_variants import variants_query_params


def find_my_combos(
    deck: DeckRequest,
    *,
    q: str | None = None,
    limit: int | None = None,
    offset: int | None = None,
    ordering: str | None = None,
    group_by_combo: bool | None = None,
    count: bool | None = None,
    variant: str | None = None,
) -> FindMyCombosPage:
    # by_alias=True manda camelCase no corpo, que é o formato do Spellbook.
    payload = deck.model_dump(mode="json", by_alias=True)
    raw = spellbook_request(
        "POST",
        "/find-my-combos",
        params=variants_query_params(
            q=q,
            limit=limit,
            offset=offset,
            ordering=ordering,
            group_by_combo=group_by_combo,
            count=count,
            variant=variant,
        ),
        json=payload,
    )
    return FindMyCombosPage.model_validate(raw)


def estimate_bracket(
    deck: DeckRequest,
    *,
    unknown_commanders: bool | None = None,
) -> EstimateBracketResult:
    payload = deck.model_dump(mode="json", by_alias=True)
    raw = spellbook_request(
        "POST",
        "/estimate-bracket",
        params={"unknownCommanders": unknown_commanders},
        json=payload,
    )
    return EstimateBracketResult.model_validate(raw)


def explain_query(q: str) -> QueryExplanation:
    raw = spellbook_request("GET", "/explain-query", params={"q": q})
    return QueryExplanation.model_validate(raw)


def card_list_from_url(url: str) -> Deck:
    raw = spellbook_request("GET", "/card-list-from-url", params={"url": url})
    return Deck.model_validate(raw)


def card_list_from_text(text: str) -> Deck:
    # O Spellbook espera o deck como texto puro, uma carta por linha.
    raw = spellbook_request(
        "POST",
        "/card-list-from-text",
        content=text,
        content_type="text/plain",
    )
    return Deck.model_validate(raw)
