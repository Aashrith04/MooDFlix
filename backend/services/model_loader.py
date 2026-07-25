"""
Shared SentenceTransformer loader — one model instance for emotion, intent, and ranking.
"""
import logging
from typing import Optional

logger = logging.getLogger(__name__)

_shared_model = None
_load_attempted = False


def get_shared_st_model():
    """Return a singleton SentenceTransformer('all-MiniLM-L6-v2') or None."""
    global _shared_model, _load_attempted
    if _load_attempted:
        return _shared_model
    _load_attempted = True
    try:
        from sentence_transformers import SentenceTransformer
        logger.info("Loading shared SentenceTransformer ('all-MiniLM-L6-v2')...")
        _shared_model = SentenceTransformer("all-MiniLM-L6-v2")
        logger.info("Shared SentenceTransformer ready.")
    except Exception as e:
        logger.warning(f"Shared SentenceTransformer unavailable: {e}")
        _shared_model = None
    return _shared_model
