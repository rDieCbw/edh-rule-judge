from app.schemas.catalogs import Catalog, CatalogName
from app.services.scryfall_client import scryfall_path, scryfall_request


def get_catalog(name: CatalogName) -> Catalog:
    # name.value é o texto da URL, por exemplo "land-types".
    raw = scryfall_request("GET", scryfall_path("catalog", name.value))
    return Catalog.model_validate(raw)
