from app.schemas.symbols import CardSymbolList, ManaCost
from app.services.scryfall_client import scryfall_request


def list_symbols() -> CardSymbolList:
    # GET /symbology devolve todos os símbolos de uma vez. Não há página seguinte.
    raw = scryfall_request("GET", "/symbology")
    return CardSymbolList.model_validate(raw)


def parse_mana(cost: str) -> ManaCost:
    raw = scryfall_request("GET", "/symbology/parse-mana", params={"cost": cost})
    return ManaCost.model_validate(raw)
