from app.schemas.spellbook.common import PaginatedList, SpellbookModel, ZoneLocation


class Template(SpellbookModel):
    """Molde de carta genérica, como "Creature" ou "Mana Rock"."""

    id: int
    name: str
    scryfall_query: str
    scryfall_api: str


class TemplateDetail(Template):
    variant_count: int


class TemplateInVariant(SpellbookModel):
    template: Template
    zone_locations: list[ZoneLocation | str]
    battlefield_card_state: str
    exile_card_state: str
    library_card_state: str
    graveyard_card_state: str
    must_be_commander: bool
    quantity: int


class PaginatedTemplateDetailList(PaginatedList[TemplateDetail]):
    """Página de templates."""
