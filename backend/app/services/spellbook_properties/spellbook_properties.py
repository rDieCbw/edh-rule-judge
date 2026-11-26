from app.schemas.spellbook.misc import PaginatedWebsitePropertyList, WebsiteProperty
from app.services.spellbook_client import spellbook_path, spellbook_request


def list_properties(
    *,
    limit: int | None = None,
    offset: int | None = None,
    count: bool | None = None,
) -> PaginatedWebsitePropertyList:
    raw = spellbook_request(
        "GET",
        "/properties/",
        params={"limit": limit, "offset": offset, "count": count},
    )
    return PaginatedWebsitePropertyList.model_validate(raw)


def get_property(key: str) -> WebsiteProperty:
    raw = spellbook_request("GET", spellbook_path("properties", key) + "/")
    return WebsiteProperty.model_validate(raw)
