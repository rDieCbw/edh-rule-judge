from fastapi import APIRouter, Query

from app.schemas.glossary import GlossaryLookupResult, GlossaryMeta
from app.services.glossary import ensure_fresh, lookup_glossary

router = APIRouter()


@router.get("/api/glossary/lookup", response_model=GlossaryLookupResult)
def glossary_lookup(
    term: str = Query(..., min_length=1),
    language: str | None = Query(None),
) -> GlossaryLookupResult:
    return lookup_glossary(term, language)


@router.post("/api/glossary/ensure-fresh", response_model=GlossaryMeta)
def glossary_ensure_fresh(
    cr_version: str | None = Query(None),
) -> GlossaryMeta:
    return ensure_fresh(cr_version)
