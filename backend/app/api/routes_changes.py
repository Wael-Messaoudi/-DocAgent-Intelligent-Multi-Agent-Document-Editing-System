from fastapi import APIRouter

from app.api.routes_documents import to_out
from app.schemas.change import Change, ChangeStatus, DecisionRequest
from app.schemas.document import DocumentOut
from app.services import store
from app.services.diff_service import apply_changes

router = APIRouter(prefix="/api/changes", tags=["changes"])


@router.get("/{doc_id}", response_model=list[Change])
def list_changes(doc_id: str):
    return store.get_session(doc_id).changes


@router.post("/{doc_id}/decide", response_model=list[Change])
def decide(doc_id: str, body: DecisionRequest):
    """Accepter / refuser des modifications (une, plusieurs ou toutes)."""
    s = store.get_session(doc_id)
    by_id = {c.id: c for c in s.changes}
    for d in body.decisions:
        if d.change_id in by_id:
            by_id[d.change_id].status = d.status
    return s.changes


@router.post("/{doc_id}/accept-all", response_model=list[Change])
def accept_all(doc_id: str):
    s = store.get_session(doc_id)
    for c in s.changes:
        c.status = ChangeStatus.accepted
    return s.changes


@router.post("/{doc_id}/apply", response_model=DocumentOut)
def apply(doc_id: str):
    """Applique les modifications acceptées. Les positions changent : la liste est vidée,
    il faut relancer une correction pour de nouvelles propositions."""
    s = store.get_session(doc_id)
    s.text, _ = apply_changes(s.text, s.changes)
    s.changes = []
    s.issues = s.analysis = s.summary = None
    return to_out(s)


@router.post("/{doc_id}/reset", response_model=DocumentOut)
def reset(doc_id: str):
    """Revient au texte d'origine."""
    s = store.get_session(doc_id)
    s.text, s.changes = s.original_text, []
    s.issues = s.analysis = s.summary = None
    return to_out(s)
