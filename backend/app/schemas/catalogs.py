from enum import Enum

from app.schemas.common import ScryfallModel


class CatalogName(str, Enum):
    """Nomes de catálogo publicados pelo Scryfall. O valor é o trecho final da URL."""

    card_names = "card-names"
    artist_names = "artist-names"
    word_bank = "word-bank"
    creature_types = "creature-types"
    planeswalker_types = "planeswalker-types"
    land_types = "land-types"
    artifact_types = "artifact-types"
    enchantment_types = "enchantment-types"
    spell_types = "spell-types"
    powers = "powers"
    toughnesses = "toughnesses"
    loyalties = "loyalties"
    watermarks = "watermarks"
    keyword_abilities = "keyword-abilities"
    keyword_actions = "keyword-actions"
    ability_words = "ability-words"
    supertypes = "supertypes"


class Catalog(ScryfallModel):
    """Lista de textos, como tipos de terreno ou nomes de carta."""

    object: str
    total_values: int
    data: list[str]
    # Autocomplete de cartas não manda uri. O endpoint de catálogo manda.
    uri: str | None = None
