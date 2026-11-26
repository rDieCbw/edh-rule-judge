from app.schemas.rulings import RulingList
from app.services.scryfall_client import scryfall_path, scryfall_request


def rulings_by_card_id(card_id: str) -> RulingList:
    raw = scryfall_request("GET", scryfall_path("cards", card_id, "rulings"))
    return RulingList.model_validate(raw)


def rulings_by_set(set_code: str, collector_number: str) -> RulingList:
    raw = scryfall_request("GET", scryfall_path("cards", set_code, collector_number, "rulings"))
    return RulingList.model_validate(raw)


def rulings_by_multiverse_id(multiverse_id: int) -> RulingList:
    raw = scryfall_request("GET", scryfall_path("cards", "multiverse", multiverse_id, "rulings"))
    return RulingList.model_validate(raw)


def rulings_by_mtgo_id(mtgo_id: int) -> RulingList:
    raw = scryfall_request("GET", scryfall_path("cards", "mtgo", mtgo_id, "rulings"))
    return RulingList.model_validate(raw)


def rulings_by_arena_id(arena_id: int) -> RulingList:
    raw = scryfall_request("GET", scryfall_path("cards", "arena", arena_id, "rulings"))
    return RulingList.model_validate(raw)
