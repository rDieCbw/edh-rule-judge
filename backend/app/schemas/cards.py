from typing import Literal
from uuid import UUID

from pydantic import Field, model_validator

from app.schemas.common import ScryfallList, ScryfallModel

# Cores de mana. O Scryfall usa essas letras, não os nomes em inglês.
Color = Literal["W", "U", "B", "R", "G"]
# produced_mana também usa C para mana incolor.
ProducedMana = Literal["W", "U", "B", "R", "G", "C"]
Legality = Literal["legal", "not_legal", "restricted", "banned"]


class RelatedCard(ScryfallModel):
    """Carta ligada a outra: token, parte de meld ou peça de combo."""

    id: UUID
    object: Literal["related_card"]
    component: str
    name: str
    type_line: str
    uri: str


class CardFace(ScryfallModel):
    """Uma face de carta multiface, só com dados de jogo. Sem arte nem texto impresso."""

    object: Literal["card_face"]
    name: str
    mana_cost: str
    oracle_text: str | None = None
    colors: list[Color] | None = None
    color_indicator: list[Color] | None = None
    power: str | None = None
    toughness: str | None = None
    defense: str | None = None
    loyalty: str | None = None
    type_line: str | None = None
    cmc: float | None = None
    layout: str | None = None
    oracle_id: UUID | None = None


class Card(ScryfallModel):
    """Carta com campos Core e Gameplay. A seção Print Fields não faz parte deste modelo."""

    object: Literal["card"]
    id: UUID
    oracle_id: UUID | None = None
    multiverse_ids: list[int] | None = None
    resource_id: str | None = None
    arena_id: int | None = None
    mtgo_id: int | None = None
    mtgo_foil_id: int | None = None
    tcgplayer_id: int | None = None
    tcgplayer_etched_id: int | None = None
    cardmarket_id: int | None = None
    lang: str
    layout: str
    uri: str
    scryfall_uri: str
    rulings_uri: str
    prints_search_uri: str
    name: str
    mana_cost: str | None = None
    cmc: float
    type_line: str
    oracle_text: str | None = None
    colors: list[Color] | None = None
    color_identity: list[Color]
    color_indicator: list[Color] | None = None
    produced_mana: list[ProducedMana] | None = None
    keywords: list[str]
    legalities: dict[str, Legality]
    reserved: bool
    power: str | None = None
    toughness: str | None = None
    defense: str | None = None
    loyalty: str | None = None
    hand_modifier: str | None = None
    life_modifier: str | None = None
    edhrec_rank: int | None = None
    penny_rank: int | None = None
    game_changer: bool | None = None
    card_faces: list[CardFace] | None = None
    all_parts: list[RelatedCard] | None = None


class CardList(ScryfallList[Card]):
    """Uma página de cartas."""


class CardIdentifier(ScryfallModel):
    """Uma forma de apontar para uma carta na coleção. Pelo menos um esquema do Scryfall é obrigatório."""

    id: UUID | None = None
    mtgo_id: int | None = None
    multiverse_id: int | None = None
    oracle_id: UUID | None = None
    illustration_id: UUID | None = None
    name: str | None = None
    set: str | None = None
    collector_number: str | None = None

    @model_validator(mode="after")
    def matches_scryfall_schema(self) -> "CardIdentifier":
        # O Scryfall aceita id, mtgo_id, multiverse_id, oracle_id, illustration_id,
        # name, name+set, ou collector_number+set. Qualquer outra mistura é recusada.
        has_single_key = any(
            value is not None
            for value in (
                self.id,
                self.mtgo_id,
                self.multiverse_id,
                self.oracle_id,
                self.illustration_id,
                self.name,
            )
        )
        has_collector_and_set = self.collector_number is not None and self.set is not None
        if has_single_key or has_collector_and_set:
            return self
        raise ValueError(
            "Identifier needs id, mtgo_id, multiverse_id, oracle_id, illustration_id, name, or collector_number with set."
        )


class CardCollectionRequest(ScryfallModel):
    """Corpo de POST /api/cards/collection. No máximo 75 identificadores."""

    identifiers: list[CardIdentifier] = Field(min_length=1, max_length=75)


class CardCollection(CardList):
    """Resposta da coleção: cartas achadas e identificadores que o Scryfall não encontrou."""

    not_found: list[CardIdentifier] = Field(default_factory=list)
