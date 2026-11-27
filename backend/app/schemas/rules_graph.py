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
]

EdgeGranularity = Literal["rule", "section"]


class RulesGraphNode(RulesGraphModel):
    ruleRef: str
    text: str
    parentRef: str | None = None
    subrules: list[str] = Field(default_factory=list)
    references: list[str] = Field(default_factory=list)
    overrides: list[str] = Field(default_factory=list)
    layer: str | None = None
    # Structural kind: chapter/section root vs numbered/lettered rule.
    nodeKind: Literal["section", "keyword", "rule"] = "rule"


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
