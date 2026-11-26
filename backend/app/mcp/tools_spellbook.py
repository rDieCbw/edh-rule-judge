from __future__ import annotations

from app.mcp.logging_utils import log_tool_call
from app.mcp.server import mcp
from app.schemas.spellbook.decks import CardInDeck, DeckRequest, FindMyCombosPage
from app.schemas.spellbook.variants import PaginatedVariantList, Variant
from app.services.spellbook_decks import spellbook_decks as decks_service
from app.services.spellbook_variants import spellbook_variants as variants_service


@mcp.tool()
@log_tool_call("search_combos")
def search_combos(
    q: str | None = None,
    limit: int | None = None,
    offset: int | None = None,
) -> PaginatedVariantList:
    """Search Commander Spellbook combo variants (optional Spellbook query syntax)."""
    return variants_service.list_variants(q=q, limit=limit, offset=offset)


@mcp.tool()
@log_tool_call("get_combo")
def get_combo(variant_id: str) -> Variant:
    """Get a Commander Spellbook combo variant by id."""
    return variants_service.get_variant(variant_id)


@mcp.tool()
@log_tool_call("find_combos_for_cards")
def find_combos_for_cards(
    main: list[CardInDeck],
    commanders: list[CardInDeck] | None = None,
    q: str | None = None,
    limit: int | None = None,
    offset: int | None = None,
) -> FindMyCombosPage:
    """Find Spellbook combos present or almost present in a card list / deck."""
    deck = DeckRequest(main=main, commanders=commanders or [])
    return decks_service.find_my_combos(deck, q=q, limit=limit, offset=offset)
