from __future__ import annotations

from app.mcp.server import mcp
from app.schemas.comprehensive_rules import ComprehensiveRulesMetadata
from app.services.comprehensive_rules import get_metadata


@mcp.resource(
    "mtg://comprehensive-rules/metadata",
    name="comprehensive_rules_metadata",
    title="Comprehensive Rules metadata",
    description="Version, publication date, and source of the Comprehensive Rules snapshot.",
    mime_type="application/json",
)
def comprehensive_rules_metadata() -> ComprehensiveRulesMetadata:
    return get_metadata()
