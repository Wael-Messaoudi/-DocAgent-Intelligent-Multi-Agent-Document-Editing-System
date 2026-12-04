import difflib
import re

from app.schemas.change import Change, ChangeStatus, DiffPart


def _tokens(s: str) -> list[str]:
    return re.findall(r"\s+|\w+|[^\w\s]", s)


def word_diff(original: str, proposed: str) -> list[DiffPart]:
    a, b = _tokens(original), _tokens(proposed)
    parts: list[DiffPart] = []
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if tag == "equal":
            parts.append(DiffPart(op="equal", text="".join(a[i1:i2])))
        else:
            if i2 > i1:
                parts.append(DiffPart(op="delete", text="".join(a[i1:i2])))
            if j2 > j1:
                parts.append(DiffPart(op="insert", text="".join(b[j1:j2])))
    return parts


def _find_free(text: str, needle: str, used: list[tuple[int, int]]) -> int:
    pos = text.find(needle)
    while pos != -1:
        end = pos + len(needle)
        if all(end <= u0 or pos >= u1 for u0, u1 in used):
            return pos
        pos = text.find(needle, pos + 1)
    return -1


def locate_changes(text: str, changes: list[Change]) -> list[Change]:
    """Garde uniquement les modifications dont l'original existe vraiment dans le texte
    (anti-hallucination), sans chevauchement, et calcule leur position + le diff."""
    used: list[tuple[int, int]] = []
    valid: list[Change] = []
    for c in changes:
        if not c.original or c.original == c.proposed:
            continue
        start = _find_free(text, c.original, used)
        if start < 0:
            continue
        used.append((start, start + len(c.original)))
        c.start = start
        c.status = ChangeStatus.pending
        c.diff = word_diff(c.original, c.proposed)
        valid.append(c)
    valid.sort(key=lambda c: c.start)
    for i, c in enumerate(valid, 1):
        c.id = f"c{i}"
    return valid


def apply_changes(text: str, changes: list[Change]) -> tuple[str, int]:
    """Applique les modifications acceptées (de la fin vers le début pour garder les positions)."""
    accepted = sorted(
        (c for c in changes if c.status == ChangeStatus.accepted and c.start >= 0),
        key=lambda c: c.start,
        reverse=True,
    )
    for c in accepted:
        text = text[: c.start] + c.proposed + text[c.start + len(c.original):]
    return text, len(accepted)
