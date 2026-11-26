from app.schemas.spellbook.cards import CardInVariant
from app.schemas.spellbook.common import BracketTag, PaginatedList, SpellbookModel, VariantStatus
from app.schemas.spellbook.features import FeatureProducedByVariant
from app.schemas.spellbook.templates import TemplateInVariant


class Combo(SpellbookModel):
    id: int


class VariantLegalities(SpellbookModel):
    commander: bool
    pauper_commander_main: bool
    pauper_commander: bool
    oathbreaker: bool
    predh: bool
    standard_brawl: bool
    brawl: bool
    competitive_brawl: bool
    alchemy: bool
    vintage: bool
    legacy: bool
    premodern: bool
    modern: bool
    pioneer: bool
    standard: bool
    pauper: bool


class VariantPrices(SpellbookModel):
    tcgplayer: str
    cardkingdom: str
    cardmarket: str


class Variant(SpellbookModel):
    """Um combo/variante do Commander Spellbook."""

    id: str
    status: VariantStatus
    uses: list[CardInVariant]
    requires: list[TemplateInVariant]
    produces: list[FeatureProducedByVariant]
    of: list[Combo]
    includes: list[Combo]
    identity: str
    mana_needed: str
    mana_value_needed: int
    easy_prerequisites: str
    notable_prerequisites: str
    description: str
    notes: str
    popularity: int | None = None
    salt: float | None = None
    salt_vote_count: int
    spoiler: bool
    bracket_tag: BracketTag
    legalities: VariantLegalities
    prices: VariantPrices
    variant_count: int


class PaginatedVariantList(PaginatedList[Variant]):
    """Página de variants (combos)."""
