from typing import Literal

from app.schemas.cards import Card, CardCollection, CardCollectionRequest, CardList
from app.schemas.catalogs import Catalog
from app.services.scryfall_client import scryfall_path, scryfall_request

SearchUnique = Literal["cards", "art", "prints"]
SearchOrder = Literal[
    "name",
    "set",
    "released",
    "rarity",
    "color",
    "usd",
    "tix",
    "eur",
    "cmc",
    "power",
    "toughness",
    "edhrec",
    "penny",
    "artist",
    "review",
]
SearchDirection = Literal["auto", "asc", "desc"]


def list_cards(page: int | None = None) -> CardList:
    # GET /cards devolve uma página do catálogo inteiro.
    raw = scryfall_request("GET", "/cards", params={"page": page})
    return CardList.model_validate(raw)


def search_cards(
    query: str,
    *,
    unique: SearchUnique | None = None,
    order: SearchOrder | None = None,
    direction: SearchDirection | None = None,
    include_extras: bool | None = None,
    include_multilingual: bool | None = None,
    include_variations: bool | None = None,
    page: int | None = None,
) -> CardList:
    # O parâmetro da API se chama "dir", não "direction".
    raw = scryfall_request(
        "GET",
        "/cards/search",
        params={
            "q": query,
            "unique": unique,
            "order": order,
            "dir": direction,
            "include_extras": include_extras,
            "include_multilingual": include_multilingual,
            "include_variations": include_variations,
            "page": page,
        },
    )
    return CardList.model_validate(raw)


def named_card(
    *,
    exact: str | None = None,
    fuzzy: str | None = None,
    set_code: str | None = None,
) -> Card:
    # "set" é o nome do parâmetro no Scryfall.
    raw = scryfall_request(
        "GET",
        "/cards/named",
        params={"exact": exact, "fuzzy": fuzzy, "set": set_code},
    )
    return Card.model_validate(raw)


def autocomplete_cards(query: str, *, include_extras: bool | None = None) -> Catalog:
    # A resposta é uma lista de nomes, o mesmo formato de um catálogo.
    raw = scryfall_request(
        "GET",
        "/cards/autocomplete",
        params={"q": query, "include_extras": include_extras},
    )
    return Catalog.model_validate(raw)


def random_card(query: str | None = None) -> Card:
    raw = scryfall_request("GET", "/cards/random", params={"q": query})
    return Card.model_validate(raw)


def card_by_id(card_id: str) -> Card:
    raw = scryfall_request("GET", scryfall_path("cards", card_id))
    return Card.model_validate(raw)


def card_by_set(set_code: str, collector_number: str, lang: str | None = None) -> Card:
    parts: list[object] = ["cards", set_code, collector_number]
    if lang is not None:
        parts.append(lang)
    raw = scryfall_request("GET", scryfall_path(*parts))
    return Card.model_validate(raw)


def card_by_multiverse_id(multiverse_id: int) -> Card:
    raw = scryfall_request("GET", scryfall_path("cards", "multiverse", multiverse_id))
    return Card.model_validate(raw)


def card_by_mtgo_id(mtgo_id: int) -> Card:
    raw = scryfall_request("GET", scryfall_path("cards", "mtgo", mtgo_id))
    return Card.model_validate(raw)


def card_by_arena_id(arena_id: int) -> Card:
    raw = scryfall_request("GET", scryfall_path("cards", "arena", arena_id))
    return Card.model_validate(raw)


def card_by_tcgplayer_id(tcgplayer_id: int) -> Card:
    raw = scryfall_request("GET", scryfall_path("cards", "tcgplayer", tcgplayer_id))
    return Card.model_validate(raw)


def card_by_cardmarket_id(cardmarket_id: int) -> Card:
    raw = scryfall_request("GET", scryfall_path("cards", "cardmarket", cardmarket_id))
    return Card.model_validate(raw)


def collect_cards(body: CardCollectionRequest) -> CardCollection:
    # exclude_none tira chaves vazias. mode="json" transforma UUID em texto, que é o que o Scryfall espera.
    payload = body.model_dump(mode="json", exclude_none=True)
    raw = scryfall_request("POST", "/cards/collection", json=payload)
    return CardCollection.model_validate(raw)
