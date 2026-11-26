from datetime import date

from pydantic import BaseModel, ConfigDict, Field


class ComprehensiveRulesModel(BaseModel):
    model_config = ConfigDict(extra="forbid")


class ComprehensiveRulesMetadata(ComprehensiveRulesModel):
    version: str
    published_at: date
    source_name: str
    source_url: str
    rule_count: int
    section_count: int


class RulesSection(ComprehensiveRulesModel):
    section_id: str
    title: str
    parent_section_id: str | None = None
    subsection_ids: list[str] = Field(default_factory=list)


class RuleEntry(ComprehensiveRulesModel):
    rule_id: str
    text: str
    section_id: str
    parent_id: str | None = None
    children_ids: list[str] = Field(default_factory=list)
    examples: list[str] = Field(default_factory=list)
    cross_references: list[str] = Field(default_factory=list)
    depth: int


class ComprehensiveRulesDocument(ComprehensiveRulesModel):
    metadata: ComprehensiveRulesMetadata
    sections: list[RulesSection]
    rules: list[RuleEntry]
