from __future__ import annotations

from app.mcp.logging_utils import log_tool_call
from app.mcp.server import mcp
from app.schemas.comprehensive_rules import ComprehensiveRulesDocument, RuleEntry
from app.services.comprehensive_rules import get_document, get_rule


@mcp.tool()
@log_tool_call("get_rules_document")
def get_rules_document() -> ComprehensiveRulesDocument:
    """Return the full structured Magic Comprehensive Rules document."""
    return get_document()


@mcp.tool()
@log_tool_call("get_rule_by_id")
def get_rule_by_id(rule_id: str) -> RuleEntry:
    """Return a single Comprehensive Rules entry by rule id (e.g. 701.2a)."""
    return get_rule(rule_id)
