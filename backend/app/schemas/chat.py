from typing import Literal

from pydantic import BaseModel

from app.schemas.analysis import DocumentAnalysis, StructuredDocument, StructuredSummary
from app.schemas.change import Change
from app.schemas.issue import IssuesReport


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str


class ChatRequest(BaseModel):
    document_id: str
    message: str
    history: list[ChatMessage] = []


class IntentDecision(BaseModel):
    """Sortie de l'orchestrateur."""
    intent: Literal["analyze", "correct", "verify", "summarize", "structure", "research", "chitchat"]
    scope_instruction: str = ""
    reply: str = ""


class ChatResponse(BaseModel):
    agent: str
    intent: str
    reply: str
    changes: list[Change] = []
    issues: IssuesReport | None = None
    analysis: DocumentAnalysis | None = None
    summary: StructuredSummary | None = None
    structured: StructuredDocument | None = None
