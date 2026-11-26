from __future__ import annotations

import json
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path

from fastapi import HTTPException

from app.schemas.comprehensive_rules import (
    ComprehensiveRulesDocument,
    ComprehensiveRulesMetadata,
    RuleEntry,
    RulesSection,
)

_DATA_DIR = Path(__file__).resolve().parents[2] / "data" / "comprehensive_rules"
DEFAULT_SNAPSHOT_PATH = _DATA_DIR / "latest.json"
_snapshot_override: Path | None = None


@dataclass(frozen=True)
class _CachedRules:
    document: ComprehensiveRulesDocument
    by_id: dict[str, RuleEntry]


def snapshot_path() -> Path:
    return _snapshot_override or DEFAULT_SNAPSHOT_PATH


def set_snapshot_path(path: Path | None) -> None:
    """Override snapshot location (tests). Pass None to restore the default."""
    global _snapshot_override
    _snapshot_override = path
    reload_document()


@lru_cache(maxsize=1)
def _load_cached() -> _CachedRules:
    path = snapshot_path()
    if not path.is_file():
        raise FileNotFoundError(
            f"Comprehensive Rules snapshot missing: {path}. "
            "Run scripts/refresh_comprehensive_rules.py"
        )
    payload = json.loads(path.read_text(encoding="utf-8"))
    document = ComprehensiveRulesDocument.model_validate(payload)
    by_id = {rule.rule_id: rule for rule in document.rules}
    return _CachedRules(document=document, by_id=by_id)


def get_document() -> ComprehensiveRulesDocument:
    return _load_cached().document


def get_metadata() -> ComprehensiveRulesMetadata:
    return _load_cached().document.metadata


def list_sections() -> list[RulesSection]:
    return list(_load_cached().document.sections)


def get_rule(rule_id: str) -> RuleEntry:
    rule = _load_cached().by_id.get(rule_id)
    if rule is None:
        raise HTTPException(status_code=404, detail=f"Rule not found: {rule_id}")
    return rule


def reload_document() -> None:
    """Clear the in-memory cache (used by tests and after refresh)."""
    _load_cached.cache_clear()
