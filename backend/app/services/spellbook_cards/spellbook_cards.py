from app.schemas.spellbook.cards import PaginatedCardDetailList, SpellbookCardDetail
from app.services.spellbook_client import spellbook_path, spellbook_request


def list_cards(
    *,
    q: str | None = None,
    limit: int | None = None,
    offset: int | None = None,
    ordering: str | None = None,
    curated: bool | None = None,
    matched_by: list[str] | None = None,
    count: bool | None = None,
) -> PaginatedCardDetailList:
    raw = spellbook_request(
        "GET",
        "/cards/",
        params={
            "q": q,
            "limit": limit,
            "offset": offset,
            "ordering": ordering,
            "curated": curated,
            "matchedBy": matched_by,
            "count": count,
        },
    )
    return PaginatedCardDetailList.model_validate(raw)


def get_card(card_id: str) -> SpellbookCardDetail:
    # card_id pode ser o número curado ou o Oracle ID do Scryfall.
    raw = spellbook_request("GET", spellbook_path("cards", card_id) + "/")
    return SpellbookCardDetail.model_validate(raw)
