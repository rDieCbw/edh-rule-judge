from uuid import UUID

from fastapi import APIRouter

from app.schemas.rulings import RulingList
from app.services.rulings import (
    rulings_by_arena_id,
    rulings_by_card_id,
    rulings_by_mtgo_id,
    rulings_by_multiverse_id,
    rulings_by_set,
)

router = APIRouter()


@router.get("/api/rulings/cards/{card_id}", response_model=RulingList)
def by_card_id(card_id: UUID) -> RulingList:
    # Rulings da carta pelo id do Scryfall.
    return rulings_by_card_id(str(card_id))


@router.get("/api/rulings/cards/{set_code}/{collector_number}", response_model=RulingList)
def by_set(set_code: str, collector_number: str) -> RulingList:
    return rulings_by_set(set_code, collector_number)


@router.get("/api/rulings/multiverse/{multiverse_id}", response_model=RulingList)
def by_multiverse_id(multiverse_id: int) -> RulingList:
    return rulings_by_multiverse_id(multiverse_id)


@router.get("/api/rulings/mtgo/{mtgo_id}", response_model=RulingList)
def by_mtgo_id(mtgo_id: int) -> RulingList:
    return rulings_by_mtgo_id(mtgo_id)


@router.get("/api/rulings/arena/{arena_id}", response_model=RulingList)
def by_arena_id(arena_id: int) -> RulingList:
    return rulings_by_arena_id(arena_id)
