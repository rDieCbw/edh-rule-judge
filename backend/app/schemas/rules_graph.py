from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class RulesGraphModel(BaseModel):
    model_config = ConfigDict(extra="forbid")


EdgeType = Literal[
    "PART_OF",
    "REFERENCES",
    "OVERRIDES",
    "APPLIES_IN_LAYER",
    "REQUIRES_CHECK",
]

EdgeGranularity = Literal["rule", "section"]


class RulesGraphNode(RulesGraphModel):
    ruleRef: str
    text: str
    parentRef: str | None = None
    subrules: list[str] = Field(default_factory=list)
    references: list[str] = Field(default_factory=list)
    overrides: list[str] = Field(default_factory=list)
    # Major-section refs from "See section N" (mapped to three-digit roots when possible).
    sectionReferences: list[str] = Field(default_factory=list)
    # Continuous-effect layer "1".."7" when known; never the chapter id "613".
    layer: str | None = None
    # section | keyword (702.x abilities) | rule | subrule (lettered).
    nodeKind: Literal["section", "keyword", "rule", "subrule"] = "rule"


class RulesGraphEdge(RulesGraphModel):
    fromRef: str = Field(alias="from")
    toRef: str = Field(alias="to")
    type: EdgeType
    condition: str | None = None
    granularity: EdgeGranularity = "rule"

    model_config = ConfigDict(extra="forbid", populate_by_name=True)


class RulesGraphDocument(RulesGraphModel):
    crVersion: str
    nodes: list[RulesGraphNode]
    edges: list[RulesGraphEdge]
    byKeyword: dict[str, list[str]] = Field(default_factory=dict)
