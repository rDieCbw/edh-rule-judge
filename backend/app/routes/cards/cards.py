from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, HTTPException, Query

from app.schemas.cards import Card, CardCollection, CardCollectionRequest, CardList
from app.schemas.catalogs import Catalog
from app.services.cards import (
    autocomplete_cards,
    card_by_arena_id,
    card_by_cardmarket_id,
    card_by_id,
    card_by_mtgo_id,
    card_by_multiverse_id,
    card_by_set,
    card_by_tcgplayer_id,
    collect_cards,
    list_cards,
    named_card,
    random_card,
    search_cards,
)
from app.services.cards.cards import SearchDirection, SearchOrder, SearchUnique

# Caminhos fixos (/search, /named, /multiverse, ...) ficam acima de /{card_id}.
# Se ficassem abaixo, o FastAPI trataria "search" como se fosse um id de carta.
router = APIRouter()


@router.get("/api/cards", response_model=CardList)
def list_card_page(
    page: Annotated[int | None, Query(ge=1, description="Página do catálogo de cartas. Cada chamada traz só essa página.")] = None,
) -> CardList:
    return list_cards(page)


@router.get("/api/cards/search", response_model=CardList)
def search(
    q: Annotated[str, Query(min_length=1, description="Consulta na sintaxe do Scryfall.")],
    unique: Annotated[SearchUnique | None, Query(description="Agrupa por carta, arte ou impressão.")] = None,
    order: Annotated[SearchOrder | None, Query(description="Campo usado para ordenar.")] = None,
    dir: Annotated[SearchDirection | None, Query(description="Sentido da ordenação.")] = None,
    include_extras: Annotated[bool | None, Query(description="Inclui extras, como tokens.")] = None,
    include_multilingual: Annotated[bool | None, Query(description="Inclui impressões em outros idiomas.")] = None,
    include_variations: Annotated[bool | None, Query(description="Inclui variações de arte.")] = None,
    page: Annotated[int | None, Query(ge=1, description="Página da busca.")] = None,
) -> CardList:
    return search_cards(
        q,
        unique=unique,
        order=order,
        direction=dir,
        include_extras=include_extras,
        include_multilingual=include_multilingual,
        include_variations=include_variations,
        page=page,
    )


@router.get("/api/cards/named", response_model=Card)
def named(
    exact: Annotated[str | None, Query(description="Nome exato da carta.")] = None,
    fuzzy: Annotated[str | None, Query(description="Nome aproximado da carta.")] = None,
    set: Annotated[str | None, Query(description="Código do set, como 'cmm'.")] = None,
) -> Card:
    # Sem exact e sem fuzzy o Scryfall também recusaria. Respondemos 422 antes da chamada.
    if exact is None and fuzzy is None:
        raise HTTPException(status_code=422, detail="Provide exact or fuzzy.")
    return named_card(exact=exact, fuzzy=fuzzy, set_code=set)


@router.get("/api/cards/autocomplete", response_model=Catalog)
def autocomplete(
    q: Annotated[str, Query(min_length=1, description="Começo do nome da carta.")],
    include_extras: Annotated[bool | None, Query(description="Inclui extras no autocomplete.")] = None,
) -> Catalog:
    return autocomplete_cards(q, include_extras=include_extras)


@router.get("/api/cards/random", response_model=Card)
def random(
    q: Annotated[str | None, Query(description="Se vier preenchido, a carta aleatória também obedece à busca.")] = None,
) -> Card:
    return random_card(q)


@router.get("/api/cards/multiverse/{multiverse_id}", response_model=Card)
def by_multiverse_id(multiverse_id: int) -> Card:
    return card_by_multiverse_id(multiverse_id)


@router.get("/api/cards/mtgo/{mtgo_id}", response_model=Card)
def by_mtgo_id(mtgo_id: int) -> Card:
    return card_by_mtgo_id(mtgo_id)


@router.get("/api/cards/arena/{arena_id}", response_model=Card)
def by_arena_id(arena_id: int) -> Card:
    return card_by_arena_id(arena_id)


@router.get("/api/cards/tcgplayer/{tcgplayer_id}", response_model=Card)
def by_tcgplayer_id(tcgplayer_id: int) -> Card:
    return card_by_tcgplayer_id(tcgplayer_id)


@router.get("/api/cards/cardmarket/{cardmarket_id}", response_model=Card)
def by_cardmarket_id(cardmarket_id: int) -> Card:
    return card_by_cardmarket_id(cardmarket_id)


@router.post("/api/cards/collection", response_model=CardCollection)
def collection(body: CardCollectionRequest) -> CardCollection:
    return collect_cards(body)


@router.get("/api/cards/{set_code}/{collector_number}", response_model=Card)
def by_set(
    set_code: str,
    collector_number: str,
    lang: Annotated[str | None, Query(description="Idioma da impressão, como 'pt' ou 'ja'.")] = None,
) -> Card:
    return card_by_set(set_code, collector_number, lang)


@router.get("/api/cards/{card_id}", response_model=Card)
def by_id(card_id: UUID) -> Card:
    return card_by_id(str(card_id))
