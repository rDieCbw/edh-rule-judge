from app.schemas.spellbook.features import Feature, PaginatedFeatureList
from app.services.spellbook_client import spellbook_path, spellbook_request


def list_features(
    *,
    q: str | None = None,
    limit: int | None = None,
    offset: int | None = None,
    cards: list[int] | None = None,
    status: list[str] | None = None,
    count: bool | None = None,
) -> PaginatedFeatureList:
    raw = spellbook_request(
        "GET",
        "/features/",
        params={
            "q": q,
            "limit": limit,
            "offset": offset,
            "cards": cards,
            "status": status,
            "count": count,
        },
    )
    return PaginatedFeatureList.model_validate(raw)


def get_feature(feature_id: int) -> Feature:
    raw = spellbook_request("GET", spellbook_path("features", feature_id) + "/")
    return Feature.model_validate(raw)
