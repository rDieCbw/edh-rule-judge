from __future__ import annotations

from pathlib import Path

import pytest

from app.services.comprehensive_rules.comprehensive_rules import set_snapshot_path
from app.services.comprehensive_rules.parser import parse_comprehensive_rules_txt

FIXTURES = Path(__file__).parent / "fixtures"
SAMPLE_TXT = FIXTURES / "sample_cr.txt"


@pytest.fixture
def sample_cr_text() -> str:
    return SAMPLE_TXT.read_text(encoding="utf-8")


@pytest.fixture
def sample_document(sample_cr_text: str):
    return parse_comprehensive_rules_txt(sample_cr_text)


@pytest.fixture
def sample_snapshot(tmp_path: Path, sample_document):
    path = tmp_path / "latest.json"
    path.write_text(sample_document.model_dump_json(), encoding="utf-8")
    set_snapshot_path(path)
    yield path
    set_snapshot_path(None)
