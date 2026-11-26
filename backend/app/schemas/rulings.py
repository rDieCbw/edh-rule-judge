from datetime import date
from typing import Literal
from uuid import UUID

from app.schemas.common import ScryfallList, ScryfallModel


class Ruling(ScryfallModel):
    """Nota oficial (wotc) ou nota do Scryfall sobre uma carta."""

    object: Literal["ruling"]
    oracle_id: UUID
    source: Literal["wotc", "scryfall"]
    published_at: date
    comment: str


class RulingList(ScryfallList[Ruling]):
    """Lista de rulings de uma carta."""
