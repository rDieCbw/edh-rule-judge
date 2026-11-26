from typing import Generic, TypeVar

from pydantic import BaseModel, ConfigDict

T = TypeVar("T")


class ScryfallModel(BaseModel):
    # extra="ignore" descarta chaves do JSON que não estão declaradas aqui.
    # É assim que os Print Fields somem da resposta, mesmo o Scryfall os enviando.
    model_config = ConfigDict(extra="ignore")


class ScryfallList(ScryfallModel, Generic[T]):
    """Envelope de lista do Scryfall. Cada rota devolve só uma página."""

    object: str
    has_more: bool
    data: list[T]
    # URL da próxima página no Scryfall. Este app não a segue sozinho.
    next_page: str | None = None
    total_cards: int | None = None
