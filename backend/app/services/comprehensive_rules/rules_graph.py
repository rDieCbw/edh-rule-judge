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
GLOSSARY_PATH = (
    Path(__file__).resolve().parents[2] / "data" / "glossary" / "keywords.json"
)

_OVERRIDE_CUES = (
    "instead of",
    "except as",
    "notwithstanding",
    "this rule takes precedence",
    "takes precedence over",
)

_RULE_ID_IN_TEXT = re.compile(r"\b(\d{3}(?:\.\d+[a-z]*)?)\b", re.IGNORECASE)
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
    rid = rule_id.strip()
    if re.fullmatch(r"\d{3}", rid):
        return "section"
    # Keyword ability family members: 702.x / 702.xletter
    if re.fullmatch(r"702\.\d+[a-z]?", rid, flags=re.IGNORECASE):
        return "keyword"
    if re.fullmatch(r"\d{3}\.\d+[a-z]?", rid, flags=re.IGNORECASE):
        return "keyword"
    return "rule"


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

    for rule in doc.rules:
        layer = _layer_for(rule.rule_id)
        override_refs = _override_refs_same_sentence(rule)
        overrides = [ref for ref in override_refs if ref in by_id and ref != rule.rule_id]

        nodes.append(
            RulesGraphNode(
                ruleRef=rule.rule_id,
                text=rule.text,
                parentRef=rule.parent_id,
                subrules=list(rule.children_ids),
                references=list(rule.cross_references),
                overrides=overrides,
                layer=layer,
                nodeKind=classify_node_kind(rule.rule_id),  # type: ignore[arg-type]
            )
        )

        for child in rule.children_ids:
            add_edge(rule.rule_id, child, "PART_OF", granularity="rule")

        for ref in rule.cross_references:
            add_edge(rule.rule_id, ref, "REFERENCES")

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

    by_keyword = _build_keyword_index(glossary_path or GLOSSARY_PATH)
    return RulesGraphDocument(
        crVersion=doc.metadata.version,
        nodes=nodes,
        edges=edges,
        byKeyword=by_keyword,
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


def _layer_for(rule_id: str) -> str | None:
    if rule_id == "613" or rule_id.startswith("613."):
        return "613"
    return None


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
    """Rebuild graph.json when CR version drifts or schema lacks granularity."""
    doc = get_document()
    path = graph_path()
    if path.is_file():
        try:
            raw = json.loads(path.read_text(encoding="utf-8"))
            current = RulesGraphDocument.model_validate(raw)
            edges = raw.get("edges") if isinstance(raw, dict) else None
            has_granularity = (
                isinstance(edges, list)
                and len(edges) > 0
                and isinstance(edges[0], dict)
                and "granularity" in edges[0]
            )
            if current.crVersion == doc.metadata.version and has_granularity:
                return current
        except Exception:
            pass
    write_rules_graph(path, doc)
    return get_rules_graph()
