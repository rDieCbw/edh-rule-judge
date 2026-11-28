from __future__ import annotations

import json
from pathlib import Path

from app.services.glossary import (
    lookup_glossary,
    set_glossary_path,
    set_http_get,
)
from app.services.glossary.glossary import (
    _locale_from_hint,
    ensure_fresh,
    find_in_document,
    load_glossary,
)


SAMPLE_HTML = """
<html><body>
<h2>INICIATIVA</h2>
<p>Criaturas com iniciativa causam dano antes das outras.</p>
<h2>First Strike</h2>
<p>Creatures with first strike deal combat damage first.</p>
</body></html>
"""


def test_locale_from_hint_accepts_iso639_2_por() -> None:
    assert _locale_from_hint("por") == "pt"
    assert _locale_from_hint("pt-BR") == "pt"
    assert _locale_from_hint("eng") == "en"


def test_lookup_hit_from_flat_file(tmp_path: Path) -> None:
    src = Path(__file__).resolve().parents[1] / "app" / "data" / "glossary" / "keywords.json"
    dest = tmp_path / "keywords.json"
    dest.write_text(src.read_text(encoding="utf-8"), encoding="utf-8")
    set_glossary_path(dest)
    set_http_get(None)

    result = lookup_glossary("iniciativa", "pt", allow_online=False)
    assert result.found is True
    assert result.entry is not None
    assert result.entry.englishCanonical == "first strike"
    assert result.persistedFromOnline is False

    set_glossary_path(None)


def test_lookup_miss_fetches_and_persists(tmp_path: Path) -> None:
    dest = tmp_path / "keywords.json"
    dest.write_text(
        json.dumps(
            {
                "meta": {
                    "comprehensiveRulesVersion": "2026-11-06",
                    "updatedAt": "2026-11-27T00:00:00+00:00",
                    "sources": [],
                    "stale": False,
                },
                "entries": [],
            }
        ),
        encoding="utf-8",
    )
    set_glossary_path(dest)

    def fake_get(url: str) -> str:
        return SAMPLE_HTML

    set_http_get(fake_get)
    # Avoid Scryfall/MTGJSON in unit test — empty keyword set still persists local title.
    result = lookup_glossary("iniciativa", "pt", allow_online=True)
    assert result.found is True
    assert result.persistedFromOnline is True
    assert result.entry is not None

    reloaded = load_glossary()
    hit = find_in_document(reloaded, "iniciativa")
    assert hit is not None

    set_http_get(None)
    set_glossary_path(None)


def test_ensure_fresh_marks_version(tmp_path: Path) -> None:
    dest = tmp_path / "keywords.json"
    dest.write_text(
        json.dumps(
            {
                "meta": {
                    "comprehensiveRulesVersion": "old",
                    "updatedAt": "2026-11-27T00:00:00+00:00",
                    "sources": [],
                    "stale": False,
                },
                "entries": [],
            }
        ),
        encoding="utf-8",
    )
    set_glossary_path(dest)
    meta = ensure_fresh("2026-11-06")
    assert meta.comprehensiveRulesVersion == "2026-11-06"
    assert meta.stale is True
    set_glossary_path(None)
