from __future__ import annotations

from mcp.server.mcpserver.exceptions import ToolError

from app.mcp.logging_utils import log_tool_call
from app.mcp.server import mcp
from app.schemas.cards import Card, CardList
from app.schemas.rulings import RulingList
from app.services.cards import cards as cards_service
from app.services.rulings import rulings as rulings_service


@mcp.tool()
@log_tool_call("search_cards")
def search_cards(query: str, page: int | None = None) -> CardList:
    """Search Scryfall for cards matching a query string (Scryfall syntax)."""
    return cards_service.search_cards(query, page=page)


@mcp.tool()
@log_tool_call("get_card")
def get_card(card_id: str) -> Card:
    """Get a Scryfall card by its Scryfall id."""
    return cards_service.card_by_id(card_id)


@mcp.tool()
@log_tool_call("get_card_rulings")
def get_card_rulings(card_id: str) -> RulingList:
    """Get official rulings for a Scryfall card id."""
    return rulings_service.rulings_by_card_id(card_id)


@mcp.tool()
@log_tool_call("get_card_by_name")
def get_card_by_name(
    exact: str | None = None,
    fuzzy: str | None = None,
    set_code: str | None = None,
) -> Card:
    """Look up a card by exact or fuzzy name (at least one of exact/fuzzy required)."""
    if exact is None and fuzzy is None:
        raise ToolError("Provide at least one of: exact, fuzzy")
    return cards_service.named_card(exact=exact, fuzzy=fuzzy, set_code=set_code)
