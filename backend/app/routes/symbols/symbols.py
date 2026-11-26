from typing import Annotated

from fastapi import APIRouter, Query

from app.schemas.symbols import CardSymbolList, ManaCost
from app.services.symbols import list_symbols, parse_mana

router = APIRouter()


@router.get("/api/symbols", response_model=CardSymbolList)
def symbols() -> CardSymbolList:
    return list_symbols()


@router.get("/api/symbols/parse-mana", response_model=ManaCost)
def mana(
    cost: Annotated[str, Query(min_length=1, description="Custo no formato do Scryfall, como {2}{U}{U}.")],
) -> ManaCost:
    return parse_mana(cost)
