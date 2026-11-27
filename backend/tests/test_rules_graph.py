from __future__ import annotations

from app.services.comprehensive_rules.rules_graph import (
    build_rules_graph,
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
