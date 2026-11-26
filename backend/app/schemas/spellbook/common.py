from enum import Enum
from typing import Generic, TypeVar

from fastapi.routing import APIRoute
from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel

T = TypeVar("T")


class SpellbookModel(BaseModel):
    # Lê camelCase do Spellbook (aliases) e, com response_model_by_alias=False,
    # devolve snake_case na nossa API.
    # extra="ignore" descarta campos futuros que ainda não modelamos.
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
        extra="ignore",
    )


class SpellbookRoute(APIRoute):
    # O FastAPI serializa por alias por padrão. Aqui forçamos snake_case na saída.
    def __init__(self, *args, **kwargs):
        kwargs["response_model_by_alias"] = False
        super().__init__(*args, **kwargs)


class PaginatedList(SpellbookModel, Generic[T]):
    """Envelope padrão de listagem do Django REST Framework."""

    count: int | None = None
    next: str | None = None
    previous: str | None = None
    results: list[T]


class BracketTag(str, Enum):
    UNPLAYABLE = "R"
    SPICY = "S"
    POWERFUL = "P"
    OPTIMAL = "O"
    CASUAL = "C"
    ESSENTIAL = "E"
    BREW = "B"


class VariantStatus(str, Enum):
    NEW = "N"
    DRAFT = "D"
    NOT_READY = "NR"
    OK = "OK"
    EXAMPLE = "E"
    RESTORE = "R"
    NOT_WORKING = "NW"
    NEEDS_FIX = "RF"


class FeatureStatus(str, Enum):
    HIDDEN_UTILITY = "HU"
    PUBLIC_UTILITY = "PU"
    HIDDEN = "H"
    CONTEXTUAL = "C"
    STANDALONE = "S"


class ZoneLocation(str, Enum):
    HAND = "H"
    BATTLEFIELD = "B"
    COMMAND = "C"
    EXILE = "E"
    GRAVEYARD = "G"
    LIBRARY = "L"


class LayoutRotation(str, Enum):
    CLOCKWISE = "clockwise"
    COUNTERCLOCKWISE = "counterclockwise"
    FLIP = "flip"
