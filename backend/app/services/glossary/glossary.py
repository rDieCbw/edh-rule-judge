from __future__ import annotations

import json
import re
import threading
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
from typing import Any, Callable
import httpx

from app.schemas.catalogs import CatalogName
from app.schemas.glossary import (
    GlossaryDocument,
    GlossaryEntry,
    GlossaryLocaleText,
    GlossaryLookupResult,
    GlossaryMeta,
)
from app.services.catalogs import get_catalog
from app.services.comprehensive_rules import get_document

_DATA_DIR = Path(__file__).resolve().parents[2] / "data" / "glossary"
DEFAULT_GLOSSARY_PATH = _DATA_DIR / "keywords.json"

_WIZARDS_UA = "edh-builder/0.1 (Magic AI glossary; +https://github.com/local)"
_MTGJSON_KEYWORDS_URL = "https://mtgjson.com/api/v5/Keywords.json"

_path_override: Path | None = None
_lock = threading.Lock()
_http_get: Callable[[str], str] | None = None


def glossary_path() -> Path:
    return _path_override or DEFAULT_GLOSSARY_PATH


def set_glossary_path(path: Path | None) -> None:
    """Override glossary file location (tests). Pass None to restore default."""
    global _path_override
    _path_override = path


def set_http_get(fn: Callable[[str], str] | None) -> None:
    """Inject HTTP GET for tests. Pass None to use httpx."""
    global _http_get
    _http_get = fn


def _normalize(text: str) -> str:
    return " ".join(text.strip().lower().split())


def _slug_id(english_canonical: str) -> str:
    return re.sub(r"[^a-z0-9]+", "_", english_canonical.lower()).strip("_")


def load_glossary() -> GlossaryDocument:
    path = glossary_path()
    if not path.exists():
        return GlossaryDocument(
            meta=GlossaryMeta(
                comprehensiveRulesVersion="",
                updatedAt=datetime.now(timezone.utc).isoformat(),
                sources=[],
            ),
            entries=[],
        )
    raw = json.loads(path.read_text(encoding="utf-8"))
    return GlossaryDocument.model_validate(raw)


def save_glossary(doc: GlossaryDocument) -> None:
    path = glossary_path()
    path.parent.mkdir(parents=True, exist_ok=True)
    payload = doc.model_dump(mode="json")
    tmp = path.with_suffix(".json.tmp")
    tmp.write_text(
        json.dumps(payload, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    tmp.replace(path)


def find_in_document(
    doc: GlossaryDocument,
    term: str,
) -> tuple[GlossaryEntry, str] | None:
    needle = _normalize(term)
    if not needle:
        return None
    for entry in doc.entries:
        for alias in entry.aliases:
            if _normalize(alias) == needle:
                return entry, "alias"
        if _normalize(entry.englishCanonical) == needle:
            return entry, "englishCanonical"
        if _normalize(entry.id.replace("_", " ")) == needle:
            return entry, "id"
        for locale_text in entry.locales.values():
            if _normalize(locale_text.term) == needle:
                return entry, "locale.term"
    return None


# ISO 639-2 → 639-1 aliases models sometimes emit instead of BCP-47 primary tags.
_ISO639_2_TO_1 = {
    "por": "pt",
    "eng": "en",
    "spa": "es",
    "fra": "fr",
    "fre": "fr",
    "deu": "de",
    "ger": "de",
    "ita": "it",
}


def _locale_from_hint(language_hint: str | None) -> str:
    if not language_hint:
        return "en"
    code = language_hint.strip().lower().replace("_", "-")
    primary = code.split("-", 1)[0]
    primary = _ISO639_2_TO_1.get(primary, primary)
    if primary in {"pt", "en", "es", "fr", "de", "it"}:
        return primary
    # Legacy region tags like ptbr without hyphen.
    if primary.startswith("pt"):
        return "pt"
    if primary.startswith("en"):
        return "en"
    return primary


def _wizards_locale_path(locale: str) -> str:
    if locale == "pt":
        return "pt-BR"
    if locale == "en":
        return "en"
    return locale


class _GlossaryHtmlParser(HTMLParser):
    """Extract h2/h3 headings and following paragraph text from Wizards glossary pages."""

    def __init__(self) -> None:
        super().__init__()
        self._in_heading = False
        self._heading_buf: list[str] = []
        self._in_p = False
        self._p_buf: list[str] = []
        self._current_term: str | None = None
        self.entries: list[tuple[str, str]] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if tag in {"h2", "h3"}:
            self._flush_paragraph()
            self._in_heading = True
            self._heading_buf = []
        elif tag == "p" and self._current_term:
            self._in_p = True
            self._p_buf = []

    def handle_endtag(self, tag: str) -> None:
        if tag in {"h2", "h3"} and self._in_heading:
            self._in_heading = False
            title = " ".join("".join(self._heading_buf).split()).strip()
            if title and len(title) < 80:
                self._current_term = title
            else:
                self._current_term = None
        elif tag == "p" and self._in_p:
            self._in_p = False
            self._flush_paragraph()

    def handle_data(self, data: str) -> None:
        if self._in_heading:
            self._heading_buf.append(data)
        elif self._in_p:
            self._p_buf.append(data)

    def _flush_paragraph(self) -> None:
        if not self._current_term:
            return
        text = " ".join("".join(self._p_buf).split()).strip()
        self._p_buf = []
        if not text:
            return
        # Keep first substantive paragraph per heading.
        if any(t == self._current_term for t, _ in self.entries):
            return
        self.entries.append((self._current_term, text))


def _http_get_text(url: str) -> str:
    if _http_get is not None:
        return _http_get(url)
    response = httpx.get(
        url,
        headers={"User-Agent": _WIZARDS_UA, "Accept": "text/html"},
        timeout=15.0,
        follow_redirects=True,
    )
    response.raise_for_status()
    return response.text


def fetch_wizards_glossary_entries(locale: str) -> list[tuple[str, str]]:
    path = _wizards_locale_path(locale)
    url = f"https://magic.wizards.com/{path}/keyword-glossary"
    html = _http_get_text(url)
    parser = _GlossaryHtmlParser()
    parser.feed(html)
    return parser.entries


def _english_keyword_set() -> set[str]:
    names: set[str] = set()
    for catalog_name in (
        CatalogName.keyword_abilities,
        CatalogName.keyword_actions,
        CatalogName.ability_words,
    ):
        try:
            catalog = get_catalog(catalog_name)
            for item in catalog.data:
                names.add(_normalize(item))
        except Exception:
            pass
    try:
        raw = httpx.get(_MTGJSON_KEYWORDS_URL, timeout=15.0).json()
        data = raw.get("data") or {}
        for key in ("keywordAbilities", "keywordActions", "abilityWords"):
            for item in data.get(key) or []:
                if isinstance(item, str):
                    names.add(_normalize(item))
    except Exception:
        pass
    return names


def _match_online_term(
    term: str,
    locale: str,
) -> GlossaryEntry | None:
    needle = _normalize(term)
    locale_entries = fetch_wizards_glossary_entries(locale)
    en_entries = (
        fetch_wizards_glossary_entries("en")
        if locale != "en"
        else locale_entries
    )

    local_hit: tuple[str, str] | None = None
    for title, definition in locale_entries:
        if _normalize(title) == needle or needle in _normalize(title):
            local_hit = (title, definition)
            break
    if local_hit is None:
        # Also try EN page directly when user typed English.
        for title, definition in en_entries:
            if _normalize(title) == needle or needle in _normalize(title):
                local_hit = (title, definition)
                locale = "en"
                break
    if local_hit is None:
        return None

    local_title, local_def = local_hit
    en_names = _english_keyword_set()

    english_canonical: str | None = None
    if locale == "en" or _normalize(local_title) in en_names:
        english_canonical = local_title.lower()
    else:
        # Pair with EN glossary by shared definition tokens / title search in EN set.
        for en_title, en_def in en_entries:
            if _normalize(en_title) in en_names or True:
                # Prefer EN title that appears in Scryfall/MTGJSON set.
                if _normalize(en_title) in en_names:
                    # Heuristic: same definition length band or shared rare words.
                    local_tokens = set(re.findall(r"[a-zA-ZÀ-ÿ]{4,}", local_def.lower()))
                    en_tokens = set(re.findall(r"[a-zA-ZÀ-ÿ]{4,}", en_def.lower()))
                    if local_tokens & en_tokens:
                        # Weak signal; keep scanning for better — use first Scryfall-known with overlap
                        if english_canonical is None:
                            english_canonical = en_title.lower()
        if english_canonical is None and _normalize(local_title) in en_names:
            english_canonical = local_title.lower()

    # If still unknown, accept EN title equal to needle when present in catalog.
    if english_canonical is None and needle in en_names:
        english_canonical = needle

    if english_canonical is None:
        # Last resort: use local title as canonical only if EN catalog contains it.
        if _normalize(local_title) in en_names:
            english_canonical = _normalize(local_title)
        else:
            # Persist with englishCanonical = local title lowercased; kind other.
            english_canonical = _normalize(local_title)

    # Prefer catalog casing.
    for known in en_names:
        if known == _normalize(english_canonical):
            english_canonical = known
            break

    kind: Any = "keyword_ability"
    entry_id = _slug_id(english_canonical)
    locales: dict[str, GlossaryLocaleText] = {
        "en": GlossaryLocaleText(
            term=english_canonical.title()
            if english_canonical.islower()
            else english_canonical,
            definition=local_def if locale == "en" else "",
        ),
        locale: GlossaryLocaleText(term=local_title, definition=local_def),
    }
    if locale != "en":
        for en_title, en_def in en_entries:
            if _normalize(en_title) == _normalize(english_canonical):
                locales["en"] = GlossaryLocaleText(term=en_title, definition=en_def)
                break

    aliases = list(
        {
            _normalize(local_title),
            _normalize(english_canonical),
            needle,
        }
    )
    return GlossaryEntry(
        id=entry_id,
        englishCanonical=english_canonical,
        kind=kind,
        locales=locales,
        aliases=aliases,
        sourceUrl=f"https://magic.wizards.com/{_wizards_locale_path(locale)}/keyword-glossary",
    )


def upsert_entry(doc: GlossaryDocument, entry: GlossaryEntry) -> GlossaryDocument:
    entries = [e for e in doc.entries if e.id != entry.id and e.englishCanonical != entry.englishCanonical]
    entries.append(entry)
    doc.entries = entries
    doc.meta.updatedAt = datetime.now(timezone.utc).isoformat()
    return doc


def resolve_online_and_persist(
    term: str,
    language_hint: str | None = None,
) -> GlossaryEntry | None:
    locale = _locale_from_hint(language_hint)
    with _lock:
        entry = _match_online_term(term, locale)
        if entry is None:
            return None
        doc = load_glossary()
        doc = upsert_entry(doc, entry)
        save_glossary(doc)
        return entry


def ensure_fresh(cr_version: str | None = None) -> GlossaryMeta:
    """Mark glossary stale when CR version drifts; update stamp when matched."""
    version = cr_version
    if version is None:
        try:
            version = get_document().metadata.version
        except Exception:
            version = ""
    with _lock:
        doc = load_glossary()
        if doc.meta.comprehensiveRulesVersion != version:
            doc.meta.stale = True
            # Keep serving file; callers may refresh online later.
            doc.meta.comprehensiveRulesVersion = version or doc.meta.comprehensiveRulesVersion
            doc.meta.updatedAt = datetime.now(timezone.utc).isoformat()
            save_glossary(doc)
        else:
            doc.meta.stale = False
        return doc.meta


def lookup_glossary(
    term: str,
    language: str | None = None,
    *,
    allow_online: bool = True,
) -> GlossaryLookupResult:
    ensure_fresh()
    doc = load_glossary()
    hit = find_in_document(doc, term)
    if hit is not None:
        entry, via = hit
        return GlossaryLookupResult(
            found=True,
            termQueried=term,
            languageHint=language,
            entry=entry,
            matchedVia=via,
            persistedFromOnline=False,
        )

    if not allow_online:
        return GlossaryLookupResult(
            found=False,
            termQueried=term,
            languageHint=language,
            message="No glossary match in flat file.",
        )

    try:
        entry = resolve_online_and_persist(term, language)
    except Exception as exc:  # noqa: BLE001 — surface as not found
        return GlossaryLookupResult(
            found=False,
            termQueried=term,
            languageHint=language,
            message=f"Online glossary resolve failed: {exc}",
        )

    if entry is None:
        return GlossaryLookupResult(
            found=False,
            termQueried=term,
            languageHint=language,
            message="No glossary match online.",
        )

    return GlossaryLookupResult(
        found=True,
        termQueried=term,
        languageHint=language,
        entry=entry,
        matchedVia="online",
        persistedFromOnline=True,
    )


def scryfall_catalog_name_for_tool(name: str) -> str:
    """Map tool-friendly names to CatalogName values."""
    return name.replace("_", "-")
