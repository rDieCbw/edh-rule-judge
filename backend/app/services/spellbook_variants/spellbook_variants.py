from typing import Any

from app.schemas.spellbook.variants import PaginatedVariantList, Variant
from app.services.spellbook_client import spellbook_path, spellbook_request


def list_variants(
    *,
    q: str | None = None,
    limit: int | None = None,
    offset: int | None = None,
    ordering: str | None = None,
    group_by_combo: bool | None = None,
    count: bool | None = None,
    variant: str | None = None,
) -> PaginatedVariantList:
    # q usa a sintaxe do https://commanderspellbook.com/syntax-guide/
    raw = spellbook_request(
        "GET",
        "/variants/",
        params={
            "q": q,
            "limit": limit,
            "offset": offset,
            "ordering": ordering,
            "groupByCombo": group_by_combo,
            "count": count,
            "variant": variant,
        },
    )
    return PaginatedVariantList.model_validate(raw)


def get_variant(variant_id: str) -> Variant:
    raw = spellbook_request("GET", spellbook_path("variants", variant_id) + "/")
    return Variant.model_validate(raw)


def variants_query_params(
    *,
    q: str | None = None,
    limit: int | None = None,
    offset: int | None = None,
    ordering: str | None = None,
    group_by_combo: bool | None = None,
    count: bool | None = None,
    variant: str | None = None,
) -> dict[str, Any]:
    # Mesmos parâmetros reutilizados em find-my-combos.
    return {
        "q": q,
        "limit": limit,
        "offset": offset,
        "ordering": ordering,
        "groupByCombo": group_by_combo,
        "count": count,
        "variant": variant,
    }
