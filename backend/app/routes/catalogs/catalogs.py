from fastapi import APIRouter

from app.schemas.catalogs import Catalog, CatalogName
from app.services.catalogs import get_catalog

router = APIRouter()


@router.get("/api/catalogs/{name}", response_model=Catalog)
def catalog(name: CatalogName) -> Catalog:
    # name fora do enum nem chega no serviço: o FastAPI responde 422.
    return get_catalog(name)
