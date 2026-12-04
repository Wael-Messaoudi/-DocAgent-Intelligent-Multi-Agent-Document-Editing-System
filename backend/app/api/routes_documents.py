from fastapi import APIRouter, File, HTTPException, Query, Response, UploadFile

from app.config import get_settings
from app.schemas.document import DocumentOut, TextIn
from app.services import store
from app.services.exporter import export_document
from app.services.file_parser import parse_upload
from app.utils.text_utils import word_count

router = APIRouter(prefix="/api/documents", tags=["documents"])


def to_out(s: store.Session) -> DocumentOut:
    return DocumentOut(
        id=s.id, filename=s.filename, text=s.text,
        word_count=word_count(s.text), char_count=len(s.text),
    )


def _check_size(text: str) -> None:
    limit = get_settings().max_chars
    if len(text) > limit:
        raise HTTPException(413, f"Document trop long ({len(text)} > {limit} caractères)")


@router.post("/text", response_model=DocumentOut)
def create_from_text(body: TextIn):
    text = body.text.strip()
    if not text:
        raise HTTPException(400, "Texte vide")
    _check_size(text)
    return to_out(store.create_session(text, body.filename))


@router.post("/upload", response_model=DocumentOut)
def upload(file: UploadFile = File(...)):
    content = file.file.read()
    if len(content) > get_settings().max_upload_mb * 1024 * 1024:
        raise HTTPException(413, "Fichier trop volumineux")
    try:
        text = parse_upload(file.filename or "", content)
    except ValueError as exc:
        raise HTTPException(400, str(exc)) from exc
    _check_size(text)
    return to_out(store.create_session(text, file.filename or "document"))


@router.get("/{doc_id}", response_model=DocumentOut)
def get_document(doc_id: str):
    return to_out(store.get_session(doc_id))


@router.get("/{doc_id}/export")
def export(doc_id: str, format: str = Query("docx", pattern="^(md|txt|json|docx|pdf)$")):
    s = store.get_session(doc_id)
    title = s.filename.rsplit(".", 1)[0]
    extra = {
        "analysis": s.analysis.model_dump() if s.analysis else None,
        "issues": s.issues.model_dump() if s.issues else None,
        "summary": s.summary.model_dump() if s.summary else None,
    }
    content, media, filename = export_document(s.text, format, title, extra)
    return Response(content, media_type=media,
                    headers={"Content-Disposition": f'attachment; filename="{filename}"'})


@router.delete("/{doc_id}", status_code=204)
def delete_document(doc_id: str):
    """Suppression immédiate des données (RGPD)."""
    store.delete_session(doc_id)
