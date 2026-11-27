from fastapi import APIRouter

from app.schemas.comprehensive_rules import (
    ComprehensiveRulesDocument,
    ComprehensiveRulesMetadata,
    RuleEntry,
    RulesSection,
)
from app.schemas.rules_graph import RulesGraphDocument
from app.services.comprehensive_rules import (
    get_document,
    get_metadata,
    get_rule,
    list_sections,
)
from app.services.comprehensive_rules.rules_graph import (
    ensure_graph_matches_snapshot,
    get_rules_graph,
)

router = APIRouter()


@router.get("/api/rules/comprehensive/metadata", response_model=ComprehensiveRulesMetadata)
def comprehensive_rules_metadata() -> ComprehensiveRulesMetadata:
    return get_metadata()


@router.get("/api/rules/comprehensive", response_model=ComprehensiveRulesDocument)
def comprehensive_rules_document() -> ComprehensiveRulesDocument:
    return get_document()


@router.get(
    "/api/rules/comprehensive/graph",
    response_model=RulesGraphDocument,
)
def comprehensive_rules_graph() -> RulesGraphDocument:
    """Versioned CR reference graph (PART_OF / REFERENCES / OVERRIDES / layers)."""
    ensure_graph_matches_snapshot()
    return get_rules_graph()


@router.get("/api/rules/comprehensive/sections", response_model=list[RulesSection])
def comprehensive_rules_sections() -> list[RulesSection]:
    return list_sections()


@router.get("/api/rules/comprehensive/rules/{rule_id}", response_model=RuleEntry)
def comprehensive_rule(rule_id: str) -> RuleEntry:
    return get_rule(rule_id)
