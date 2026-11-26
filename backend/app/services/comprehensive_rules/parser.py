"""Parse the official Magic Comprehensive Rules TXT into a structured document."""

from __future__ import annotations

import re
from datetime import date, datetime
from typing import Iterable

from app.schemas.comprehensive_rules import (
    ComprehensiveRulesDocument,
    ComprehensiveRulesMetadata,
    RuleEntry,
    RulesSection,
)

SOURCE_NAME = "Wizards of the Coast — Comprehensive Rules"
SOURCE_URL = "https://magic.wizards.com/en/rules"

_EFFECTIVE_RE = re.compile(
    r"These rules are effective as of\s+(.+?)\.\s*$",
    re.IGNORECASE,
)
_MAJOR_SECTION_RE = re.compile(r"^(\d)\.\s+(.+)$")
_CHAPTER_RE = re.compile(r"^(\d{3})\.\s+(.+)$")
_NUMBERED_RULE_RE = re.compile(r"^(\d{3}\.\d+)\.\s+(.*)$")
_LETTERED_RULE_RE = re.compile(r"^(\d{3}\.\d+[a-z])\.?\s+(.*)$")
_EXAMPLE_RE = re.compile(r"^Example:\s*(.*)$", re.IGNORECASE)
_RULE_REF_RE = re.compile(r"\b(\d{3}(?:\.\d+[a-z]*)?)\b")


def parse_comprehensive_rules_txt(text: str) -> ComprehensiveRulesDocument:
    lines = text.replace("\r\n", "\n").replace("\r", "\n").split("\n")
    published_at = _parse_effective_date(lines)
    body_lines = _extract_body_lines(lines)

    sections: list[RulesSection] = []
    section_by_id: dict[str, RulesSection] = {}
    rules_ordered: list[str] = []
    rules_map: dict[str, _MutableRule] = {}

    current_major: str | None = None
    current_chapter: str | None = None
    current_rule_id: str | None = None

    for raw in body_lines:
        line = raw.strip()
        if not line:
            continue

        example_match = _EXAMPLE_RE.match(line)
        if example_match and current_rule_id is not None:
            rules_map[current_rule_id].examples.append(example_match.group(1).strip())
            continue

        major_match = _MAJOR_SECTION_RE.match(line)
        if major_match and len(major_match.group(1)) == 1:
            section_id = major_match.group(1)
            title = major_match.group(2).strip()
            section = RulesSection(section_id=section_id, title=title)
            sections.append(section)
            section_by_id[section_id] = section
            current_major = section_id
            current_chapter = None
            current_rule_id = None
            continue

        chapter_match = _CHAPTER_RE.match(line)
        if chapter_match:
            chapter_id = chapter_match.group(1)
            title = chapter_match.group(2).strip()
            parent = current_major
            section = RulesSection(
                section_id=chapter_id,
                title=title,
                parent_section_id=parent,
            )
            sections.append(section)
            section_by_id[chapter_id] = section
            if parent and parent in section_by_id:
                section_by_id[parent].subsection_ids.append(chapter_id)

            rule = _MutableRule(
                rule_id=chapter_id,
                text=title,
                section_id=chapter_id,
                parent_id=None,
                depth=1,
            )
            rules_map[chapter_id] = rule
            rules_ordered.append(chapter_id)
            current_chapter = chapter_id
            current_rule_id = chapter_id
            continue

        numbered_match = _NUMBERED_RULE_RE.match(line)
        if numbered_match:
            rule_id = numbered_match.group(1)
            body = numbered_match.group(2).strip()
            parent_id = rule_id.split(".", 1)[0]
            section_id = parent_id
            _ensure_parent_link(rules_map, parent_id, rule_id)
            rule = _MutableRule(
                rule_id=rule_id,
                text=body,
                section_id=section_id,
                parent_id=parent_id if parent_id in rules_map else None,
                depth=2,
            )
            rules_map[rule_id] = rule
            rules_ordered.append(rule_id)
            current_chapter = section_id
            current_rule_id = rule_id
            continue

        lettered_match = _LETTERED_RULE_RE.match(line)
        if lettered_match:
            rule_id = lettered_match.group(1)
            body = lettered_match.group(2).strip()
            parent_id = _lettered_parent(rule_id)
            section_id = rule_id.split(".", 1)[0]
            _ensure_parent_link(rules_map, parent_id, rule_id)
            rule = _MutableRule(
                rule_id=rule_id,
                text=body,
                section_id=section_id,
                parent_id=parent_id if parent_id in rules_map else None,
                depth=3,
            )
            rules_map[rule_id] = rule
            rules_ordered.append(rule_id)
            current_chapter = section_id
            current_rule_id = rule_id
            continue

        # Continuation of the previous rule text (rare wrapped lines).
        if current_rule_id is not None:
            existing = rules_map[current_rule_id]
            existing.text = f"{existing.text} {line}".strip()

    rule_entries = [
        rules_map[rule_id].to_entry(exclude_self=True) for rule_id in rules_ordered
    ]

    metadata = ComprehensiveRulesMetadata(
        version=published_at.isoformat(),
        published_at=published_at,
        source_name=SOURCE_NAME,
        source_url=SOURCE_URL,
        rule_count=len(rule_entries),
        section_count=len(sections),
    )
    return ComprehensiveRulesDocument(
        metadata=metadata,
        sections=sections,
        rules=rule_entries,
    )


class _MutableRule:
    __slots__ = (
        "rule_id",
        "text",
        "section_id",
        "parent_id",
        "children_ids",
        "examples",
        "depth",
    )

    def __init__(
        self,
        *,
        rule_id: str,
        text: str,
        section_id: str,
        parent_id: str | None,
        depth: int,
    ) -> None:
        self.rule_id = rule_id
        self.text = text
        self.section_id = section_id
        self.parent_id = parent_id
        self.children_ids: list[str] = []
        self.examples: list[str] = []
        self.depth = depth

    def to_entry(self, *, exclude_self: bool) -> RuleEntry:
        refs = _extract_cross_references(self.text, self.rule_id if exclude_self else None)
        for example in self.examples:
            for ref in _extract_cross_references(example, self.rule_id if exclude_self else None):
                if ref not in refs:
                    refs.append(ref)
        return RuleEntry(
            rule_id=self.rule_id,
            text=self.text,
            section_id=self.section_id,
            parent_id=self.parent_id,
            children_ids=list(self.children_ids),
            examples=list(self.examples),
            cross_references=refs,
            depth=self.depth,
        )


def _parse_effective_date(lines: Iterable[str]) -> date:
    for line in lines:
        match = _EFFECTIVE_RE.search(line.strip())
        if match:
            raw = match.group(1).strip()
            return datetime.strptime(raw, "%B %d, %Y").date()
    raise ValueError("Could not find Comprehensive Rules effective date in document header")


def _extract_body_lines(lines: list[str]) -> list[str]:
    """Skip TOC; keep numbered rules until Glossary."""
    major_hits: list[int] = []
    for index, line in enumerate(lines):
        if _MAJOR_SECTION_RE.match(line.strip()) and line.strip().startswith("1. "):
            major_hits.append(index)
    if len(major_hits) < 2:
        raise ValueError("Could not locate Comprehensive Rules body after table of contents")

    start = major_hits[1]
    end = len(lines)
    for index in range(start + 1, len(lines)):
        if lines[index].strip() == "Glossary":
            end = index
            break
    return lines[start:end]


def _lettered_parent(rule_id: str) -> str:
    # 100.1a -> 100.1 ; 704.5k -> 704.5
    match = re.match(r"^(\d{3}\.\d+)[a-z]$", rule_id)
    if not match:
        raise ValueError(f"Invalid lettered rule id: {rule_id}")
    return match.group(1)


def _ensure_parent_link(
    rules_map: dict[str, _MutableRule],
    parent_id: str,
    child_id: str,
) -> None:
    parent = rules_map.get(parent_id)
    if parent is not None and child_id not in parent.children_ids:
        parent.children_ids.append(child_id)


def _extract_cross_references(text: str, self_id: str | None) -> list[str]:
    seen: list[str] = []
    for match in _RULE_REF_RE.finditer(text):
        ref = match.group(1)
        if self_id is not None and ref == self_id:
            continue
        if ref not in seen:
            seen.append(ref)
    return seen
