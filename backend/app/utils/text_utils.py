import re
import unicodedata


def word_count(text: str) -> int:
    return len(re.findall(r"\w+", text))


def normalize(word: str) -> str:
    """Minuscule + suppression des accents (pour la recherche par mots-clés)."""
    word = unicodedata.normalize("NFKD", word.lower())
    return "".join(c for c in word if not unicodedata.combining(c))


def split_paragraphs(text: str) -> list[str]:
    return [p.strip() for p in re.split(r"\n\s*\n", text) if p.strip()]


def chunk_text(text: str, size: int = 800, overlap: int = 100) -> list[str]:
    """Découpe en morceaux ~size caractères en respectant les paragraphes."""
    chunks: list[str] = []
    current = ""
    for para in split_paragraphs(text):
        if len(current) + len(para) + 2 <= size:
            current = f"{current}\n\n{para}" if current else para
            continue
        if current:
            chunks.append(current)
        while len(para) > size:
            chunks.append(para[:size])
            para = para[size - overlap:]
        current = para
    if current:
        chunks.append(current)
    return chunks or [text]
