from fastapi import APIRouter, Depends
from pydantic import BaseModel

from app.agents.orchestrator import Orchestrator
from app.api.deps import get_orchestrator
from app.schemas.analysis import DocumentAnalysis, StructuredDocument, StructuredSummary
from app.schemas.change import Change
from app.schemas.issue import IssuesReport
from app.services import store

router = APIRouter(prefix="/api/analysis", tags=["analysis"])


class InstructionIn(BaseModel):
    instruction: str = ""


@router.post("/{doc_id}/analyze", response_model=DocumentAnalysis)
def analyze(doc_id: str, orch: Orchestrator = Depends(get_orchestrator)):
    return orch.analyze(store.get_session(doc_id))


@router.post("/{doc_id}/verify", response_model=IssuesReport)
def verify(doc_id: str, orch: Orchestrator = Depends(get_orchestrator)):
    return orch.verify(store.get_session(doc_id))


@router.post("/{doc_id}/correct", response_model=list[Change])
def correct(doc_id: str, body: InstructionIn | None = None,
            orch: Orchestrator = Depends(get_orchestrator)):
    return orch.correct(store.get_session(doc_id), body.instruction if body else "")


@router.post("/{doc_id}/summary", response_model=StructuredSummary)
def summary(doc_id: str, orch: Orchestrator = Depends(get_orchestrator)):
    return orch.summarize(store.get_session(doc_id))


@router.post("/{doc_id}/structure", response_model=StructuredDocument)
def structure(doc_id: str, body: InstructionIn | None = None,
              orch: Orchestrator = Depends(get_orchestrator)):
    return orch.structure(store.get_session(doc_id), body.instruction if body else "")
