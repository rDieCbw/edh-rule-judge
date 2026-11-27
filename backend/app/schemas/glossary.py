from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class GlossaryModel(BaseModel):
    model_config = ConfigDict(extra="forbid")


class GlossaryLocaleText(GlossaryModel):
    term: str
    definition: str = ""
    rule_id: str | None = None


class GlossaryEntry(GlossaryModel):
    id: str
    englishCanonical: str
    kind: Literal["keyword_ability", "keyword_action", "ability_word", "other"] = (
        "keyword_ability"
    )
    locales: dict[str, GlossaryLocaleText] = Field(default_factory=dict)
    aliases: list[str] = Field(default_factory=list)
    sourceUrl: str | None = None


class GlossaryMeta(GlossaryModel):
    comprehensiveRulesVersion: str
    updatedAt: str
    sources: list[str] = Field(default_factory=list)
    stale: bool = False


class GlossaryDocument(GlossaryModel):
    meta: GlossaryMeta
    entries: list[GlossaryEntry] = Field(default_factory=list)


class GlossaryLookupResult(GlossaryModel):
    found: bool
    termQueried: str
    languageHint: str | None = None
    entry: GlossaryEntry | None = None
    matchedVia: str | None = None
    persistedFromOnline: bool = False
    message: str | None = None
