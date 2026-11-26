from pathlib import Path

import pytest
from fastapi import HTTPException

from app.services.comprehensive_rules import get_document, get_metadata, get_rule, list_sections
from app.services.comprehensive_rules.comprehensive_rules import DEFAULT_SNAPSHOT_PATH


def test_service_loads_sample_snapshot(sample_snapshot: Path) -> None:
    metadata = get_metadata()
    assert metadata.version == "2024-01-15"
    assert metadata.rule_count > 0

    sections = list_sections()
    assert any(section.section_id == "1" for section in sections)

    document = get_document()
    assert len(document.rules) == metadata.rule_count

    rule = get_rule("101.2a")
    assert rule.section_id == "101"
    assert "113.10" in rule.cross_references


def test_service_missing_rule_returns_404(sample_snapshot: Path) -> None:
    with pytest.raises(HTTPException) as exc_info:
        get_rule("999.9z")
    assert exc_info.value.status_code == 404


def test_vendored_snapshot_exists_and_parses() -> None:
    from app.services.comprehensive_rules.comprehensive_rules import set_snapshot_path

    set_snapshot_path(None)
    assert DEFAULT_SNAPSHOT_PATH.is_file()
    metadata = get_metadata()
    assert metadata.source_url == "https://magic.wizards.com/en/rules"
    assert metadata.rule_count > 1000
    assert metadata.published_at.isoformat() == metadata.version
