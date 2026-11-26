from app.schemas.spellbook.misc import PaginatedVariantAliasList, VariantAlias
from app.services.spellbook_client import spellbook_path, spellbook_request


def list_aliases(
    *,
    limit: int | None = None,
    offset: int | None = None,
    count: bool | None = None,
) -> PaginatedVariantAliasList:
    raw = spellbook_request(
        "GET",
        "/variant-aliases/",
        params={"limit": limit, "offset": offset, "count": count},
    )
    return PaginatedVariantAliasList.model_validate(raw)


def get_alias(alias_id: str) -> VariantAlias:
    raw = spellbook_request("GET", spellbook_path("variant-aliases", alias_id) + "/")
    return VariantAlias.model_validate(raw)
