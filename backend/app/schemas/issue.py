from enum import Enum

from pydantic import BaseModel, Field


class IssueType(str, Enum):
    contradiction = "contradiction"
    missing_info = "missing_info"
    inconsistency = "inconsistency"
    ambiguity = "ambiguity"


class Severity(str, Enum):
    low = "low"
    medium = "medium"
    high = "high"


class Issue(BaseModel):
    id: str = ""
    type: IssueType
    severity: Severity
    excerpt: str = Field(description="Citation exacte du document concernée par le problème")
    description: str
    suggestion: str


class IssuesReport(BaseModel):
    issues: list[Issue] = []
    consistency_score: int = Field(default=100, ge=0, le=100)
    verdict: str = ""
