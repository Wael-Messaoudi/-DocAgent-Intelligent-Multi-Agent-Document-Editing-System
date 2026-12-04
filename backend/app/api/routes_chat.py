from fastapi import APIRouter, Depends

from app.agents.orchestrator import Orchestrator
from app.api.deps import get_orchestrator
from app.schemas.chat import ChatRequest, ChatResponse
from app.services import store

router = APIRouter(prefix="/api/chat", tags=["chat"])


@router.post("", response_model=ChatResponse)
def chat(body: ChatRequest, orch: Orchestrator = Depends(get_orchestrator)):
    session = store.get_session(body.document_id)
    return orch.chat(session, body.message, body.history)
