"""Round-trip fidelity: graph nodes/refs/overrides vs parsed CR snapshot."""

from __future__ import annotations

from app.services.comprehensive_rules.comprehensive_rules import get_document
from app.services.comprehensive_rules.rules_graph import (
    _OVERRIDE_CUES,
    _SECTION_REF_RE,
    build_rules_graph,
    map_major_section_to_root,
)

def _expected_section_roots(text: str, known_ids: set[str]) -> set[str]:
    found: set[str] = set()
    for match in _SECTION_REF_RE.finditer(text or ""):
        mapped = map_major_section_to_root(match.group(1), known_ids)
        if mapped:
            found.add(mapped)
    return found


def _has_strict_override_cue(text: str) -> bool:
    lower = (text or "").lower()
    return any(cue in lower for cue in _OVERRIDE_CUES)


def test_graph_fidelity_canonical_cases() -> None:
    graph = build_rules_graph()
    by_ref = {n.ruleRef: n for n in graph.nodes}

    # Coverage of combat-critical families.
    for rid in ("510.4", "702.4", "702.4b", "704.5", "704.5f", "704.5g", "613.1a"):
        assert rid in by_ref, f"missing node {rid}"

    # 100.1b → See section 8 → 800
    assert "800" in by_ref["100.1b"].sectionReferences

    # 101.4b "except as" must NOT be OVERRIDES
    assert "101.4a" not in by_ref["101.4b"].overrides

    # 702.4 is keyword ability family
    assert by_ref["702.4"].nodeKind == "keyword"

    # 613.1a Layer 1
    assert by_ref["613.1a"].layer == "1"


def test_graph_fidelity_round_trip() -> None:
    doc = get_document()
    graph = build_rules_graph(doc)
    by_ref = {n.ruleRef: n for n in graph.nodes}
    known_ids = set(by_ref.keys())

    missing_nodes: list[str] = []
    missing_refs: list[tuple[str, str]] = []
    missing_sections: list[tuple[str, str]] = []
    false_overrides: list[tuple[str, str]] = []

    for rule in doc.rules:
        node = by_ref.get(rule.rule_id)
        if node is None:
            missing_nodes.append(rule.rule_id)
            continue

        # Parser cross_references are the authoritative set the builder copies.
        parser_refs = set(rule.cross_references)
        for ref in parser_refs:
            if ref not in node.references:
                missing_refs.append((rule.rule_id, ref))

        expected_sections = _expected_section_roots(rule.text, known_ids)
        for sect in expected_sections:
            if sect in known_ids and sect not in (node.sectionReferences or []):
                missing_sections.append((rule.rule_id, sect))

        if node.overrides and not _has_strict_override_cue(
            f"{rule.text} {' '.join(rule.examples)}"
        ):
            for ov in node.overrides:
                false_overrides.append((rule.rule_id, ov))

    assert not missing_nodes, f"missing_nodes ({len(missing_nodes)}): {missing_nodes[:20]}"
    assert not missing_refs, f"missing_refs ({len(missing_refs)}): {missing_refs[:20]}"
    assert not missing_sections, (
        f"missing_sections ({len(missing_sections)}): {missing_sections[:20]}"
    )
    assert not false_overrides, (
        f"false_overrides ({len(false_overrides)}): {false_overrides[:20]}"
    )

    # Node count must match snapshot.
    assert len(graph.nodes) == len(doc.rules)
