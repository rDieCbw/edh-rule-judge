from app.schemas.spellbook.common import FeatureStatus, PaginatedList, SpellbookModel


class Feature(SpellbookModel):
    """Resultado ou utilidade que um combo produz (ex.: Infinite Mana)."""

    id: int
    name: str
    uncountable: bool
    status: FeatureStatus


class FeatureProducedByVariant(SpellbookModel):
    feature: Feature
    quantity: int


class PaginatedFeatureList(PaginatedList[Feature]):
    """Página de features."""
