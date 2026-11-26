from pydantic import Field

from app.schemas.spellbook.cards import SpellbookCard
from app.schemas.spellbook.common import BracketTag, SpellbookModel
from app.schemas.spellbook.variants import Variant


class CardInDeck(SpellbookModel):
    card: str
    quantity: int = 1


class Deck(SpellbookModel):
    main: list[CardInDeck]
    commanders: list[CardInDeck]


class DeckRequest(SpellbookModel):
    """Corpo enviado ao Spellbook em find-my-combos e estimate-bracket."""

    main: list[CardInDeck] = Field(default_factory=list)
    commanders: list[CardInDeck] = Field(default_factory=list)


class FindMyCombosResponse(SpellbookModel):
    identity: str
    included: list[Variant]
    included_by_changing_commanders: list[Variant]
    almost_included: list[Variant]
    almost_included_by_adding_colors: list[Variant]
    almost_included_by_changing_commanders: list[Variant]
    almost_included_by_adding_colors_and_changing_commanders: list[Variant]


class FindMyCombosPage(SpellbookModel):
    """Aqui results é um objeto, não uma lista."""

    count: int | None = None
    next: str | None = None
    previous: str | None = None
    results: FindMyCombosResponse


class ClassifiedCard(SpellbookModel):
    card: SpellbookCard
    quantity: int
    banned: bool
    game_changer: bool
    mass_land_denial: bool
    extra_turn: bool


class ClassifiedVariant(SpellbookModel):
    combo: Variant
    relevant: bool
    borderline_relevant: bool
    arguably_two_card: bool
    definitely_two_card: bool
    speed: int
    mass_land_denial: bool
    extra_turn: bool
    lock: bool
    skip_turns: bool
    control_all_opponents: bool
    control_some_opponents: bool


class EstimateBracketResult(SpellbookModel):
    bracket_tag: BracketTag
    cards: list[ClassifiedCard]
    combos: list[ClassifiedVariant]
