from typing import Annotated

from fastapi import APIRouter, Query

from app.schemas.spellbook.common import SpellbookRoute
from app.schemas.spellbook.templates import PaginatedTemplateDetailList, TemplateDetail
from app.services.spellbook_templates import get_template, list_templates

router = APIRouter(route_class=SpellbookRoute)


@router.get("/api/spellbook/templates", response_model=PaginatedTemplateDetailList)
def templates(
    q: Annotated[str | None, Query()] = None,
    limit: Annotated[int | None, Query(ge=1)] = None,
    offset: Annotated[int | None, Query(ge=0)] = None,
    ordering: Annotated[str | None, Query()] = None,
    matches: Annotated[list[str] | None, Query(description="Cartas que o template cobre.")] = None,
    count: Annotated[bool | None, Query()] = None,
) -> PaginatedTemplateDetailList:
    return list_templates(
        q=q,
        limit=limit,
        offset=offset,
        ordering=ordering,
        matches=matches,
        count=count,
    )


@router.get("/api/spellbook/templates/{template_id}", response_model=TemplateDetail)
def template(template_id: int) -> TemplateDetail:
    return get_template(template_id)
