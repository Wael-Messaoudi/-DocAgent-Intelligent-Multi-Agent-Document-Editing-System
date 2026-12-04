import io
import json
import re
from xml.sax.saxutils import escape


def _slug(title: str) -> str:
    return re.sub(r"[^a-zA-Z0-9_-]+", "_", title).strip("_") or "document"


def _to_docx(text: str, title: str) -> bytes:
    from docx import Document

    doc = Document()
    doc.add_heading(title, 0)
    for line in text.splitlines():
        s = line.strip()
        if not s:
            continue
        m = re.match(r"^(#{1,3})\s+(.*)", s)
        if m:
            doc.add_heading(m.group(2), level=len(m.group(1)))
        elif s[:2] in ("- ", "* "):
            doc.add_paragraph(s[2:], style="List Bullet")
        else:
            doc.add_paragraph(s)
    buf = io.BytesIO()
    doc.save(buf)
    return buf.getvalue()


def _to_pdf(text: str, title: str) -> bytes:
    from reportlab.lib.pagesizes import A4
    from reportlab.lib.styles import getSampleStyleSheet
    from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer

    styles = getSampleStyleSheet()
    buf = io.BytesIO()
    doc = SimpleDocTemplate(buf, pagesize=A4, title=title, leftMargin=56, rightMargin=56)
    story = [Paragraph(escape(title), styles["Title"]), Spacer(1, 12)]
    for line in text.splitlines():
        s = line.strip()
        if not s:
            story.append(Spacer(1, 6))
            continue
        m = re.match(r"^(#{1,3})\s+(.*)", s)
        if m:
            story.append(Paragraph(escape(m.group(2)), styles[f"Heading{len(m.group(1))}"]))
        elif s[:2] in ("- ", "* "):
            story.append(Paragraph(escape(s[2:]), styles["Bullet"], bulletText="•"))
        else:
            story.append(Paragraph(escape(s), styles["BodyText"]))
    doc.build(story)
    return buf.getvalue()


def export_document(text: str, fmt: str, title: str = "document", extra: dict | None = None):
    """Retourne (contenu_bytes, media_type, nom_de_fichier)."""
    name = _slug(title)
    fmt = fmt.lower()
    if fmt == "md":
        return text.encode("utf-8"), "text/markdown", f"{name}.md"
    if fmt == "txt":
        return text.encode("utf-8"), "text/plain", f"{name}.txt"
    if fmt == "json":
        payload = {"text": text, **(extra or {})}
        return (
            json.dumps(payload, ensure_ascii=False, indent=2).encode("utf-8"),
            "application/json",
            f"{name}.json",
        )
    if fmt == "docx":
        return (
            _to_docx(text, title),
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            f"{name}.docx",
        )
    if fmt == "pdf":
        return _to_pdf(text, title), "application/pdf", f"{name}.pdf"
    raise ValueError("Format d'export inconnu (md, txt, json, docx, pdf)")
