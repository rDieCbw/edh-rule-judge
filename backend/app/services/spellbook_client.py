from typing import Any
from urllib.parse import quote

import httpx
from fastapi import HTTPException

# Base da API pública do Commander Spellbook.
SPELLBOOK_API_URL = "https://backend.commanderspellbook.com"

# A documentação pede um User-Agent com o nome do serviço.
SPELLBOOK_HEADERS = {"User-Agent": "edh-builder/0.1", "Accept": "application/json"}


def spellbook_path(*parts: object) -> str:
    # Monta o caminho e escapa pedaços com espaços ou símbolos.
    encoded = [quote(str(part), safe="") for part in parts]
    return "/" + "/".join(encoded)


def spellbook_request(
    method: str,
    path: str,
    *,
    params: dict[str, Any] | None = None,
    json: dict[str, Any] | None = None,
    content: str | None = None,
    content_type: str | None = None,
) -> dict[str, Any] | list[Any]:
    # None some da query. False e 0 continuam, porque são valores válidos.
    query = None
    if params is not None:
        query = {key: value for key, value in params.items() if value is not None}

    headers = dict(SPELLBOOK_HEADERS)
    if content_type is not None:
        headers["Content-Type"] = content_type

    try:
        # content serve para text/plain (lista de cartas em texto).
        # json serve para o corpo de deck em find-my-combos e estimate-bracket.
        response = httpx.request(
            method,
            f"{SPELLBOOK_API_URL}{path}",
            params=query,
            json=json,
            content=content,
            headers=headers,
            timeout=10.0,
        )
    except httpx.HTTPError as error:
        raise HTTPException(status_code=502, detail="Spellbook request failed") from error

    if response.status_code >= 400:
        detail: Any = "Spellbook request failed"
        try:
            body = response.json()
            # Erros de query vêm em "q". Outros erros costumam vir em "detail".
            if isinstance(body, dict):
                detail = body.get("detail") or body.get("q") or body
            else:
                detail = body
        except ValueError:
            pass
        raise HTTPException(status_code=response.status_code, detail=detail)

    # Lista vazia ou objeto: o serviço valida com o modelo Pydantic certo.
    if not response.content:
        return {}
    return response.json()
