"""MCP data gateway package. Importing registers tools and resources."""

from app.mcp import resources_rules as resources_rules  # noqa: F401
from app.mcp import tools_glossary as tools_glossary  # noqa: F401
from app.mcp import tools_rules as tools_rules  # noqa: F401
from app.mcp import tools_scryfall as tools_scryfall  # noqa: F401
from app.mcp import tools_spellbook as tools_spellbook  # noqa: F401
from app.mcp.server import build_streamable_http_app, mcp

__all__ = ["build_streamable_http_app", "mcp"]
