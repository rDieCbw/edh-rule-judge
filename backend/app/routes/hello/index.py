from fastapi import APIRouter

from app.services.hello import get_hello

router = APIRouter()


@router.get("/api/hello")
def hello() -> dict[str, str]:
    return get_hello()
