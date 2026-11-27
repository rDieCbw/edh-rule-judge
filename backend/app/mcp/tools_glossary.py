from __future__ import annotations

from app.mcp.logging_utils import log_tool_call
from app.mcp.server import mcp
from app.schemas.catalogs import Catalog, CatalogName
from app.schemas.glossary import GlossaryLookupResult
from app.services.catalogs import get_catalog as get_catalog_service
from app.services.glossary import lookup_glossary as lookup_glossary_service


@mcp.tool()
@log_tool_call("lookup_glossary")
def lookup_glossary(
    term: str,
    language: str | None = None,
) -> GlossaryLookupResult:
    """Look up a Magic keyword / glossary term (localized). Flat-file first; online fill-on-miss."""
    return lookup_glossary_service(term, language)


@mcp.tool()
@log_tool_call("get_catalog")
def get_catalog(name: str) -> Catalog:
    """Fetch a Scryfall catalog by name (e.g. keyword-abilities, keyword-actions, creature-types)."""
    try:
        catalog_name = CatalogName(name)
    except ValueError as exc:
        # Accept underscore form from models.
        try:
            catalog_name = CatalogName(name.replace("_", "-"))
        except ValueError:
            from mcp.server.mcpserver.exceptions import ToolError

            valid = ", ".join(item.value for item in CatalogName)
            raise ToolError(f"Unknown catalog '{name}'. Valid: {valid}") from exc
    return get_catalog_service(catalog_name)
