from typing import Any
from urllib.parse import quote

import httpx
from fastapi import HTTPException

# Base de todas as chamadas. Os serviços só completam o caminho, por exemplo "/cards/search".
SCRYFALL_API_URL = "https://api.scryfall.com"

# O Scryfall exige estes dois cabeçalhos e pede um User-Agent que identifique o aplicativo.
SCRYFALL_HEADERS = {"User-Agent": "edh-builder/0.1", "Accept": "application/json"}


def scryfall_path(*parts: object) -> str:
    # quote deixa o caminho seguro quando o número de coleção tem espaço ou símbolo.
    encoded = [quote(str(part), safe="") for part in parts]
    return "/" + "/".join(encoded)


def scryfall_request(
    method: str,
    path: str,
    *,
    params: dict[str, Any] | None = None,
    json: dict[str, Any] | None = None,
) -> dict[str, Any]:
    # None não vai para a query string. False e 0 continuam, porque são valores de verdade.
    query = None
    if params is not None:
        query = {key: value for key, value in params.items() if value is not None}

    try:
        # httpx.request espera a resposta. timeout evita a API ficar presa se o Scryfall não responder.
        response = httpx.request(
            method,
            f"{SCRYFALL_API_URL}{path}",
            params=query,
            json=json,
            headers=SCRYFALL_HEADERS,
            timeout=10.0,
        )
    except httpx.HTTPError as error:
        raise HTTPException(status_code=502, detail="Scryfall request failed") from error

    if response.status_code >= 400:
        detail = "Scryfall request failed"
        try:
            # O corpo de erro do Scryfall explica o problema no campo "details".
            detail = response.json().get("details", detail)
        except ValueError:
            pass
        raise HTTPException(status_code=response.status_code, detail=detail)

    # O JSON vira um dicionário. Quem chamou transforma esse dicionário num modelo Pydantic.
    return response.json()
