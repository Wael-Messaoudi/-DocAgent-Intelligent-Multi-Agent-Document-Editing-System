from enum import Enum
from typing import Literal

from pydantic import BaseModel


class ChangeStatus(str, Enum):
    pending = "pending"
    accepted = "accepted"
    rejected = "rejected"


class ChangeCategory(str, Enum):
    spelling = "spelling"
    grammar = "grammar"
    style = "style"
    simplification = "simplification"
    structure = "structure"


class DiffPart(BaseModel):
    op: Literal["equal", "insert", "delete"]
    text: str


class Change(BaseModel):
    id: str = ""
    category: ChangeCategory = ChangeCategory.style
    original: str
    proposed: str
    reason: str = ""
    status: ChangeStatus = ChangeStatus.pending
    start: int = -1
    diff: list[DiffPart] = []


class ChangeProposal(BaseModel):
    """Sortie brute de l'agent de correction."""
    changes: list[Change] = []


class Decision(BaseModel):
    change_id: str
    status: ChangeStatus


class DecisionRequest(BaseModel):
    decisions: list[Decision]
