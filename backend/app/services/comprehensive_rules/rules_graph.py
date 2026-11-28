from __future__ import annotations

import json
import re
from functools import lru_cache
from pathlib import Path

from fastapi import HTTPException

from app.schemas.comprehensive_rules import ComprehensiveRulesDocument, RuleEntry
from app.schemas.rules_graph import (
    EdgeGranularity,
    RulesGraphDocument,
    RulesGraphEdge,
    RulesGraphNode,
)
from app.services.comprehensive_rules.comprehensive_rules import (
    get_document,
)

_DATA_DIR = Path(__file__).resolve().parents[2] / "data" / "comprehensive_rules"
DEFAULT_GRAPH_PATH = _DATA_DIR / "graph.json"
REQUIRES_CHECK_PATH = _DATA_DIR / "requires_check.json"
GLOSSARY_PATH = (
    Path(__file__).resolve().parents[2] / "data" / "glossary" / "keywords.json"
)

# Strict precedence cues only — "except as specified in" is REFERENCES, not OVERRIDES.
_OVERRIDE_CUES = (
    "instead of",
    "notwithstanding",
    "this rule takes precedence",
    "takes precedence over",
)

_RULE_ID_IN_TEXT = re.compile(r"\b(\d{3}(?:\.\d+[a-z]*)?)\b", re.IGNORECASE)
_SECTION_REF_RE = re.compile(r"\bsee section\s+(\d+)\b", re.IGNORECASE)
_LAYER_IN_TEXT_RE = re.compile(r"\blayer\s+([1-7])\b", re.IGNORECASE)
_SENTENCE_SPLIT = re.compile(r"(?<=[.!?])\s+")

_graph_override: Path | None = None


def graph_path() -> Path:
    return _graph_override or DEFAULT_GRAPH_PATH


def set_graph_path(path: Path | None) -> None:
    global _graph_override
    _graph_override = path
    reload_graph()


def classify_rule_granularity(rule_id: str) -> EdgeGranularity:
    """Section roots are bare three-digit ids (e.g. 510, 704)."""
    return "section" if re.fullmatch(r"\d{3}", rule_id.strip()) else "rule"


def classify_node_kind(rule_id: str) -> str:
    """Structural kind: section root, 702 keyword ability, lettered subrule, or rule."""
    rid = rule_id.strip()
    if re.fullmatch(r"\d{3}", rid):
        return "section"
    # Keyword ability family only (CR 702.x).
    if re.fullmatch(r"702\.\d+[a-z]?", rid, flags=re.IGNORECASE):
        return "keyword"
    if re.fullmatch(r"\d{3}\.\d+[a-z]", rid, flags=re.IGNORECASE):
        return "subrule"
    if re.fullmatch(r"\d{3}\.\d+", rid, flags=re.IGNORECASE):
        return "rule"
    return "rule"


def map_major_section_to_root(section_num: str, known_ids: set[str]) -> str | None:
    """Map 'See section N' → three-digit root (N → N00) when that node exists."""
    raw = section_num.strip()
    if not raw.isdigit():
        return None
    n = int(raw)
    if n < 1 or n > 9:
        return None
    candidate = f"{n}00"
    if candidate in known_ids:
        return candidate
    if raw in known_ids:
        return raw
    return candidate


def build_rules_graph(
    document: ComprehensiveRulesDocument | None = None,
    *,
    glossary_path: Path | None = None,
) -> RulesGraphDocument:
    doc = document or get_document()
    by_id = {rule.rule_id: rule for rule in doc.rules}
    nodes: list[RulesGraphNode] = []
    edges: list[RulesGraphEdge] = []
    edge_keys: set[tuple[str, str, str]] = set()

    def add_edge(
        from_ref: str,
        to_ref: str,
        edge_type: str,
        *,
        condition: str | None = None,
        granularity: EdgeGranularity | None = None,
    ) -> None:
        if to_ref not in by_id and edge_type != "APPLIES_IN_LAYER":
            return
        key = (from_ref, to_ref, edge_type)
        if key in edge_keys:
            return
        edge_keys.add(key)
        gran = granularity or (
            "rule"
            if edge_type in ("PART_OF", "APPLIES_IN_LAYER")
            else classify_rule_granularity(to_ref)
        )
        edges.append(
            RulesGraphEdge.model_validate(
                {
                    "from": from_ref,
                    "to": to_ref,
                    "type": edge_type,
                    "condition": condition,
                    "granularity": gran,
                }
            )
        )

    known_ids = set(by_id.keys())

    for rule in doc.rules:
        layer = _layer_for(rule.rule_id, rule.text)
        override_refs = _override_refs_same_sentence(rule)
        overrides = [ref for ref in override_refs if ref in by_id and ref != rule.rule_id]
        section_refs = _section_refs_from_text(rule.text, known_ids)

        nodes.append(
            RulesGraphNode(
                ruleRef=rule.rule_id,
                text=rule.text,
                parentRef=rule.parent_id,
                subrules=list(rule.children_ids),
                references=list(rule.cross_references),
                overrides=overrides,
                sectionReferences=section_refs,
                layer=layer,
                nodeKind=classify_node_kind(rule.rule_id),  # type: ignore[arg-type]
            )
        )

        for child in rule.children_ids:
            add_edge(rule.rule_id, child, "PART_OF", granularity="rule")

        for ref in rule.cross_references:
            add_edge(rule.rule_id, ref, "REFERENCES")

        for ref in section_refs:
            add_edge(
                rule.rule_id,
                ref,
                "REFERENCES",
                granularity="section",
            )

        for ref in overrides:
            add_edge(rule.rule_id, ref, "OVERRIDES")

        if layer is not None:
            add_edge(
                rule.rule_id,
                "613",
                "APPLIES_IN_LAYER",
                condition=layer,
                granularity="section",
            )

    _add_requires_check_edges(add_edge, REQUIRES_CHECK_PATH)

    by_keyword = _build_keyword_index(glossary_path or GLOSSARY_PATH)
    return RulesGraphDocument(
        crVersion=doc.metadata.version,
        nodes=nodes,
        edges=edges,
        byKeyword=by_keyword,
    )


def _add_requires_check_edges(
    add_edge: object,
    catalog_path: Path,
) -> None:
    """Load procedural REQUIRES_CHECK edges from the versioned catalog."""
    if not catalog_path.is_file():
        return
    try:
        payload = json.loads(catalog_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return
    edges = payload.get("edges") if isinstance(payload, dict) else None
    if not isinstance(edges, list):
        return
    for item in edges:
        if not isinstance(item, dict):
            continue
        from_ref = item.get("from")
        to_ref = item.get("to")
        if not isinstance(from_ref, str) or not isinstance(to_ref, str):
            continue
        condition = item.get("condition")
        add_edge(  # type: ignore[operator]
            from_ref.strip(),
            to_ref.strip(),
            "REQUIRES_CHECK",
            condition=condition if isinstance(condition, str) else None,
            granularity="rule",
        )


def write_rules_graph(
    path: Path | None = None,
    document: ComprehensiveRulesDocument | None = None,
) -> Path:
    out = path or DEFAULT_GRAPH_PATH
    graph = build_rules_graph(document)
    out.parent.mkdir(parents=True, exist_ok=True)
    payload = graph.model_dump(by_alias=True)
    out.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    reload_graph()
    return out


@lru_cache(maxsize=1)
def _load_graph() -> RulesGraphDocument:
    path = graph_path()
    if not path.is_file():
        return build_rules_graph()
    payload = json.loads(path.read_text(encoding="utf-8"))
    return RulesGraphDocument.model_validate(payload)


def get_rules_graph() -> RulesGraphDocument:
    try:
        return _load_graph()
    except FileNotFoundError as exc:
        raise HTTPException(
            status_code=503,
            detail=f"Rules graph unavailable: {exc}",
        ) from exc


def reload_graph() -> None:
    _load_graph.cache_clear()


def _layer_for(rule_id: str, text: str = "") -> str | None:
    """Return continuous-effect layer \"1\"..\"7\" when known; else None."""
    rid = rule_id.strip()
    letter_match = re.fullmatch(r"613\.1([a-g])", rid, flags=re.IGNORECASE)
    if letter_match:
        return str(ord(letter_match.group(1).lower()) - ord("a") + 1)
    text_match = _LAYER_IN_TEXT_RE.search(text or "")
    if text_match and (rid == "613" or rid.startswith("613.")):
        return text_match.group(1)
    return None


def _section_refs_from_text(text: str, known_ids: set[str]) -> list[str]:
    """Extract 'See section N' → mapped three-digit roots present in the graph."""
    found: list[str] = []
    for match in _SECTION_REF_RE.finditer(text or ""):
        mapped = map_major_section_to_root(match.group(1), known_ids)
        if mapped and mapped not in found:
            found.append(mapped)
    return found


def _override_refs_same_sentence(rule: RuleEntry) -> list[str]:
    """Only refs that share a sentence with an explicit override cue."""
    blob = f"{rule.text} {' '.join(rule.examples)}"
    found: list[str] = []
    for sentence in _SENTENCE_SPLIT.split(blob):
        lower = sentence.lower()
        if not any(cue in lower for cue in _OVERRIDE_CUES):
            continue
        for match in _RULE_ID_IN_TEXT.finditer(sentence):
            ref = match.group(1)
            if ref != rule.rule_id and ref not in found:
                found.append(ref)
    return found


def _build_keyword_index(glossary_path: Path) -> dict[str, list[str]]:
    index: dict[str, list[str]] = {}
    if not glossary_path.is_file():
        return index
    payload = json.loads(glossary_path.read_text(encoding="utf-8"))
    entries = payload.get("entries") if isinstance(payload, dict) else None
    if not isinstance(entries, list):
        return index

    for entry in entries:
        if not isinstance(entry, dict):
            continue
        rule_ids: list[str] = []
        locales = entry.get("locales")
        if isinstance(locales, dict):
            for locale in locales.values():
                if isinstance(locale, dict):
                    rid = locale.get("rule_id")
                    if isinstance(rid, str) and rid.strip():
                        rule_ids.append(rid.strip())
        rule_ids = list(dict.fromkeys(rule_ids))
        if not rule_ids:
            continue

        keys: list[str] = []
        canonical = entry.get("englishCanonical")
        if isinstance(canonical, str) and canonical.strip():
            keys.append(canonical.strip().lower())
        aliases = entry.get("aliases")
        if isinstance(aliases, list):
            for alias in aliases:
                if isinstance(alias, str) and alias.strip():
                    keys.append(alias.strip().lower())
        if isinstance(locales, dict):
            for locale in locales.values():
                if isinstance(locale, dict):
                    term = locale.get("term")
                    if isinstance(term, str) and term.strip():
                        keys.append(term.strip().lower())

        for key in dict.fromkeys(keys):
            existing = index.setdefault(key, [])
            for rid in rule_ids:
                if rid not in existing:
                    existing.append(rid)
    return index


def ensure_graph_matches_snapshot() -> RulesGraphDocument:
    """Rebuild graph.json when CR version or node schema drifts."""
    doc = get_document()
    path = graph_path()
    if path.is_file():
        try:
            raw = json.loads(path.read_text(encoding="utf-8"))
            current = RulesGraphDocument.model_validate(raw)
            edges = raw.get("edges") if isinstance(raw, dict) else None
            nodes = raw.get("nodes") if isinstance(raw, dict) else None
            has_granularity = (
                isinstance(edges, list)
                and len(edges) > 0
                and isinstance(edges[0], dict)
                and "granularity" in edges[0]
            )
            has_section_refs_field = (
                isinstance(nodes, list)
                and len(nodes) > 0
                and isinstance(nodes[0], dict)
                and "sectionReferences" in nodes[0]
            )
            sample = next(
                (
                    n
                    for n in (nodes or [])
                    if isinstance(n, dict) and n.get("ruleRef") == "100.1a"
                ),
                None,
            )
            kind_ok = isinstance(sample, dict) and sample.get("nodeKind") == "subrule"
            if (
                current.crVersion == doc.metadata.version
                and has_granularity
                and has_section_refs_field
                and kind_ok
            ):
                return current
        except Exception:
            pass
    write_rules_graph(path, doc)
    return get_rules_graph()
