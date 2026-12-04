"""Recherche de passages pertinents dans le document (RAG).
Par défaut : mots-clés (rapide, sans dépendance). USE_CHROMADB=true : recherche vectorielle."""
import hashlib

from app.config import get_settings
from app.utils.logger import get_logger
from app.utils.text_utils import chunk_text, normalize

logger = get_logger("rag")
_collections: dict = {}


def _keyword_retrieve(chunks: list[str], query: str, k: int) -> list[str]:
    q = {normalize(w) for w in query.split() if len(w) > 2}
    scored = []
    for chunk in chunks:
        words = {normalize(w) for w in chunk.split()}
        scored.append((len(q & words), chunk))
    scored.sort(key=lambda x: x[0], reverse=True)
    top = [c for score, c in scored[:k] if score > 0]
    return top or chunks[:k]


def _chroma_retrieve(chunks: list[str], query: str, k: int) -> list[str]:
    import chromadb

    key = hashlib.sha1("\n".join(chunks).encode()).hexdigest()
    col = _collections.get(key)
    if col is None:
        col = chromadb.EphemeralClient().get_or_create_collection(f"doc_{key[:24]}")
        col.add(documents=chunks, ids=[str(i) for i in range(len(chunks))])
        _collections[key] = col
    res = col.query(query_texts=[query], n_results=min(k, len(chunks)))
    return res["documents"][0]


def retrieve(text: str, query: str, k: int = 4) -> list[str]:
    chunks = chunk_text(text)
    if get_settings().use_chromadb:
        try:
            return _chroma_retrieve(chunks, query, k)
        except Exception:
            logger.warning("ChromaDB indisponible, repli sur les mots-clés")
    return _keyword_retrieve(chunks, query, k)
