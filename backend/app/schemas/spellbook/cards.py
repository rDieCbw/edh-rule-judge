from uuid import UUID

from app.schemas.spellbook.common import LayoutRotation, PaginatedList, SpellbookModel, ZoneLocation
from app.schemas.spellbook.features import Feature


class SpellbookCard(SpellbookModel):
    """Resumo de carta embutido em uses de um variant."""

    id: int
    name: str
    oracle_id: UUID | None = None
    spoiler: bool
    faces: int
    type_line: str
    image_uri_front_png: str | None = None
    image_uri_front_large: str | None = None
    image_uri_front_normal: str | None = None
    image_uri_front_small: str | None = None
    image_uri_front_art_crop: str | None = None
    layout_rotation_front: LayoutRotation | None = None
    image_uri_back_png: str | None = None
    image_uri_back_large: str | None = None
    image_uri_back_normal: str | None = None
    image_uri_back_small: str | None = None
    image_uri_back_art_crop: str | None = None


class CardLegalities(SpellbookModel):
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


class CardPrices(SpellbookModel):
    tcgplayer: str
    cardkingdom: str
    cardmarket: str


class FeatureOfCard(SpellbookModel):
    id: int
    feature: Feature
    quantity: int
    zone_locations: list[ZoneLocation | str]
    battlefield_card_state: str
    exile_card_state: str
    library_card_state: str
    graveyard_card_state: str
    must_be_commander: bool


class SpellbookCardDetail(SpellbookCard):
    """Carta completa do endpoint /cards/{id}/."""

    variant_count: int
    identity: str
    color: str
    oracle_text: str
    keywords: list[str]
    mana_value: int
    mana_cost: str
    power: str
    toughness: str
    loyalty: str
    power_value: int | None = None
    toughness_value: int | None = None
    loyalty_value: int | None = None
    layout: str
    produced_mana: list[str]
    reserved: bool
    latest_printing_set: str
    reprinted: bool
    game_changer: bool
    tutor: bool
    mass_land_denial: bool
    extra_turn: bool
    features: list[FeatureOfCard]
    legalities: CardLegalities
    prices: CardPrices


class CardInVariant(SpellbookModel):
    card: SpellbookCard
    zone_locations: list[ZoneLocation | str]
    battlefield_card_state: str
    exile_card_state: str
    library_card_state: str
    graveyard_card_state: str
    must_be_commander: bool
    quantity: int
    used_face: int | None = None


class PaginatedCardDetailList(PaginatedList[SpellbookCardDetail]):
    """Página de cartas detalhadas."""
