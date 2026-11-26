from typing import Literal

from app.schemas.cards import Color
from app.schemas.common import ScryfallList, ScryfallModel


class CardSymbol(ScryfallModel):
    """Símbolo de mana ou de texto de regra, como {W} ou {T}."""

    object: Literal["card_symbol"]
    symbol: str
    english: str
    transposable: bool
    represents_mana: bool
    appears_in_mana_costs: bool
    funny: bool
    colors: list[Color]
    hybrid: bool
    phyrexian: bool
    loose_variant: str | None = None
    mana_value: float | None = None
    gatherer_alternates: list[str] | None = None
    svg_uri: str | None = None


class CardSymbolList(ScryfallList[CardSymbol]):
    """Todos os símbolos conhecidos pelo Scryfall."""


class ManaCost(ScryfallModel):
    """Custo de mana interpretado, por exemplo {2}{U}{U}."""

    object: Literal["mana_cost"]
    cost: str
    cmc: float
    colors: list[Color]
    # O Scryfall manda true quando o custo inteiro é incolor, não a quantidade de mana genérico.
    colorless: bool
    monocolored: bool
    multicolored: bool
