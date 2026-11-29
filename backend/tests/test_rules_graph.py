from __future__ import annotations

from app.services.comprehensive_rules.rules_graph import (
    build_rules_graph,
    classify_node_kind,
    classify_rule_granularity,
    ensure_graph_matches_snapshot,
)


def test_build_rules_graph_has_part_of_and_keywords() -> None:
    graph = build_rules_graph()
    assert graph.crVersion
    assert len(graph.nodes) > 100
    assert any(edge.type == "PART_OF" for edge in graph.edges)
    assert any(edge.type == "REFERENCES" for edge in graph.edges)
    assert "first strike" in graph.byKeyword
    assert "702.7" in graph.byKeyword["first strike"]


def test_ensure_graph_matches_snapshot() -> None:
    graph = ensure_graph_matches_snapshot()
    assert graph.crVersion
    assert len(graph.nodes) == len(build_rules_graph().nodes)


def test_section_reference_granularity() -> None:
    assert classify_rule_granularity("510") == "section"
    assert classify_rule_granularity("510.4") == "rule"
    graph = build_rules_graph()
    edges = [
        e
        for e in graph.edges
        if e.fromRef == "702.7a" and e.toRef == "510" and e.type == "REFERENCES"
    ]
    assert edges
    assert edges[0].granularity == "section"


def test_requires_check_edges_from_catalog() -> None:
    graph = build_rules_graph()
    lethal = [
        e
        for e in graph.edges
        if e.type == "REQUIRES_CHECK"
        and e.fromRef == "510.4"
        and e.toRef == "704.5g"
    ]
    assert lethal
    assert lethal[0].condition == "lethal_damage"
    toughness = [
        e
        for e in graph.edges
        if e.type == "REQUIRES_CHECK"
        and e.fromRef == "510.4"
        and e.toRef == "704.5f"
    ]
    assert toughness
    assert toughness[0].condition == "toughness_zero"

    procedural = {
        ("613.1", "613.2"),
        ("613.2", "613.3"),
        ("614.1", "614.4"),
        ("903.1", "903.3"),
        ("903.3", "903.4"),
    }
    have = {
        (e.fromRef, e.toRef)
        for e in graph.edges
        if e.type == "REQUIRES_CHECK"
    }
    missing = procedural - have
    assert not missing, f"missing REQUIRES_CHECK catalog edges: {missing}"


def test_overrides_not_duplicated_for_distant_cue() -> None:
    graph = build_rules_graph()
    override_edges = [
        e
        for e in graph.edges
        if e.fromRef == "702.7b" and e.toRef == "702.4" and e.type == "OVERRIDES"
    ]
    # 702.7b references double strike; it must not be OVERRIDES unless same-sentence cue.
    assert override_edges == []
    ref_edges = [
        e
        for e in graph.edges
        if e.fromRef == "702.7b" and e.toRef == "702.4" and e.type == "REFERENCES"
    ]
    assert ref_edges


def test_node_kind_distinguishes_keyword_rule_subrule() -> None:
    assert classify_node_kind("100") == "section"
    assert classify_node_kind("100.1") == "rule"
    assert classify_node_kind("100.1a") == "subrule"
    assert classify_node_kind("702.4") == "keyword"
    assert classify_node_kind("702.4b") == "keyword"
    graph = build_rules_graph()
    by_ref = {n.ruleRef: n for n in graph.nodes}
    assert by_ref["100.1a"].nodeKind == "subrule"
    assert by_ref["510.4"].nodeKind == "rule"
    assert by_ref["702.4"].nodeKind == "keyword"


def test_except_as_is_not_overrides() -> None:
    graph = build_rules_graph()
    override_edges = [
        e
        for e in graph.edges
        if e.fromRef == "101.4b" and e.toRef == "101.4a" and e.type == "OVERRIDES"
    ]
    assert override_edges == []
    by_ref = {n.ruleRef: n for n in graph.nodes}
    assert "101.4a" not in by_ref["101.4b"].overrides
    assert "101.4a" in by_ref["101.4b"].references


def test_section_see_n_mapped_to_root() -> None:
    graph = build_rules_graph()
    by_ref = {n.ruleRef: n for n in graph.nodes}
    assert "800" in by_ref["100.1b"].sectionReferences
    edges = [
        e
        for e in graph.edges
        if e.fromRef == "100.1b" and e.toRef == "800" and e.type == "REFERENCES"
    ]
    assert edges
    assert edges[0].granularity == "section"


def test_layer_1_to_7_on_613_1_letters() -> None:
    graph = build_rules_graph()
    by_ref = {n.ruleRef: n for n in graph.nodes}
    assert by_ref["613.1a"].layer == "1"
    assert by_ref["613.1g"].layer == "7"
    assert by_ref["100.1"].layer is None
    assert by_ref["613"].layer is None or by_ref["613"].layer in {
        "1",
        "2",
        "3",
        "4",
        "5",
        "6",
        "7",
    }
