"""
Shared SentenceTransformer loader — low-memory CPU singleton model instance for emotion, intent, and ranking.
"""
import os
import gc
import logging
from typing import Optional

logger = logging.getLogger(__name__)

_shared_model = None
_load_attempted = False


def get_shared_st_model():
    """Return a singleton SentenceTransformer('all-MiniLM-L6-v2') or None (lazy-loaded on CPU)."""
    global _shared_model, _load_attempted
    if _load_attempted:
        return _shared_model

    _load_attempted = True
    try:
        # Disable tokenizers thread parallelism to prevent thread explosion & RAM allocation spikes
        os.environ["TOKENIZERS_PARALLELISM"] = "false"
        
        import torch
        # Cap PyTorch intra-op CPU threads to save memory on 512MB RAM cloud hosts
        torch.set_num_threads(2)

        from sentence_transformers import SentenceTransformer
        logger.info("⚡ Lazy-loading CPU-optimized SentenceTransformer ('all-MiniLM-L6-v2')...")
        
        # Explicit CPU device to prevent any GPU/CUDA overhead
        _shared_model = SentenceTransformer("all-MiniLM-L6-v2", device="cpu")
        
        # Trigger immediate garbage collection to release peak allocation buffers
        gc.collect()
        logger.info("✅ Shared CPU SentenceTransformer loaded and ready.")
    except Exception as e:
        logger.warning(f"⚠️ Shared SentenceTransformer unavailable: {e}. Falling back to rule-enhanced semantic engine.")
        _shared_model = None
    return _shared_model

