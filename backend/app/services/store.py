"""Stockage en mémoire des sessions (aucune donnée écrite sur disque : RGPD)."""
import threading
import time
import uuid
from dataclasses import dataclass, field

from fastapi import HTTPException

from app.config import get_settings
from app.schemas.analysis import DocumentAnalysis, StructuredSummary
from app.schemas.change import Change
from app.schemas.issue import IssuesReport


@dataclass
class Session:
    id: str
    filename: str
    text: str
    original_text: str
    last_access: float = field(default_factory=time.time)
    changes: list[Change] = field(default_factory=list)
    issues: IssuesReport | None = None
    analysis: DocumentAnalysis | None = None
    summary: StructuredSummary | None = None


_sessions: dict[str, Session] = {}
_lock = threading.Lock()


def purge_expired() -> None:
    ttl = get_settings().session_ttl_minutes * 60
    now = time.time()
    with _lock:
        for sid in [k for k, v in _sessions.items() if now - v.last_access > ttl]:
            del _sessions[sid]


def create_session(text: str, filename: str) -> Session:
    purge_expired()
    sid = uuid.uuid4().hex[:12]
    session = Session(id=sid, filename=filename, text=text, original_text=text)
    with _lock:
        _sessions[sid] = session
    return session


def get_session(session_id: str) -> Session:
    with _lock:
        session = _sessions.get(session_id)
        if session:
            session.last_access = time.time()
    if not session:
        raise HTTPException(404, "Document introuvable ou session expirée")
    return session


def delete_session(session_id: str) -> None:
    with _lock:
        _sessions.pop(session_id, None)
