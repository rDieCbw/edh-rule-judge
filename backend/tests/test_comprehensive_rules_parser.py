from datetime import date

from app.services.comprehensive_rules.parser import parse_comprehensive_rules_txt


def test_parse_metadata(sample_cr_text: str) -> None:
    document = parse_comprehensive_rules_txt(sample_cr_text)
    assert document.metadata.published_at == date(2024, 1, 15)
    assert document.metadata.version == "2024-01-15"
    assert document.metadata.source_url == "https://magic.wizards.com/en/rules"
    assert "Wizards of the Coast" in document.metadata.source_name
    assert document.metadata.rule_count == len(document.rules)
    assert document.metadata.section_count == len(document.sections)


def test_parse_hierarchy_and_sections(sample_document) -> None:
    major_ids = [s.section_id for s in sample_document.sections if s.parent_section_id is None]
    assert major_ids == ["1", "2"]

    chapter_100 = next(s for s in sample_document.sections if s.section_id == "100")
    assert chapter_100.title == "General"
    assert chapter_100.parent_section_id == "1"

    rule_100 = next(r for r in sample_document.rules if r.rule_id == "100")
    assert rule_100.parent_id is None
    assert "100.1" in rule_100.children_ids
    assert "100.2" in rule_100.children_ids

    rule_100_1 = next(r for r in sample_document.rules if r.rule_id == "100.1")
    assert rule_100_1.parent_id == "100"
    assert rule_100_1.section_id == "100"
    assert rule_100_1.depth == 2
    assert "100.1a" in rule_100_1.children_ids

    rule_100_1a = next(r for r in sample_document.rules if r.rule_id == "100.1a")
    assert rule_100_1a.parent_id == "100.1"
    assert rule_100_1a.depth == 3


def test_parse_examples_and_cross_references(sample_document) -> None:
    rule_100_2 = next(r for r in sample_document.rules if r.rule_id == "100.2")
    assert len(rule_100_2.examples) == 1
    assert "100.2" not in rule_100_2.cross_references
    assert "200" in rule_100_2.cross_references

    rule_101_2 = next(r for r in sample_document.rules if r.rule_id == "101.2")
    assert len(rule_101_2.examples) == 1
    assert "101.2a" in rule_101_2.children_ids

    rule_101_2a = next(r for r in sample_document.rules if r.rule_id == "101.2a")
    assert "113.10" in rule_101_2a.cross_references

    rule_200_1 = next(r for r in sample_document.rules if r.rule_id == "200.1")
    assert "100.1a" in rule_200_1.cross_references


def test_glossary_is_not_parsed_as_rules(sample_document) -> None:
    ids = {r.rule_id for r in sample_document.rules}
    assert "Abandon" not in ids
    assert all(r.rule_id[0].isdigit() for r in sample_document.rules)
