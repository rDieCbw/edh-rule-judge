from app.schemas.spellbook.common import PaginatedList, SpellbookModel


class QueryExplanation(SpellbookModel):
    """Explicação em inglês da query do syntax guide."""

    q: str
    explanation: str


class WebsiteProperty(SpellbookModel):
    key: str
    value: str


class VariantAlias(SpellbookModel):
    id: str
    variant: str


class PaginatedWebsitePropertyList(PaginatedList[WebsiteProperty]):
    """Página de propriedades do site."""


class PaginatedVariantAliasList(PaginatedList[VariantAlias]):
    """Página de aliases de variants."""
