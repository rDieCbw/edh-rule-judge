from app.schemas.spellbook.templates import PaginatedTemplateDetailList, TemplateDetail
from app.services.spellbook_client import spellbook_path, spellbook_request


def list_templates(
    *,
    q: str | None = None,
    limit: int | None = None,
    offset: int | None = None,
    ordering: str | None = None,
    matches: list[str] | None = None,
    count: bool | None = None,
) -> PaginatedTemplateDetailList:
    raw = spellbook_request(
        "GET",
        "/templates/",
        params={
            "q": q,
            "limit": limit,
            "offset": offset,
            "ordering": ordering,
            "matches": matches,
            "count": count,
        },
    )
    return PaginatedTemplateDetailList.model_validate(raw)


def get_template(template_id: int) -> TemplateDetail:
    raw = spellbook_request("GET", spellbook_path("templates", template_id) + "/")
    return TemplateDetail.model_validate(raw)
