from functools import lru_cache
from typing import List

import numpy as np
from sentence_transformers import SentenceTransformer

from app.config import get_settings
from app.utils.logging import logger


@lru_cache(maxsize=1)
def get_sbert_model() -> SentenceTransformer:
    """
    Load a compact Sentence-BERT model once and reuse.
    all-MiniLM-L6-v2 is small and fast while still good for similarity.
    """
    logger.info("Loading Sentence-BERT model (all-MiniLM-L6-v2)...")
    model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
    logger.info("Sentence-BERT model loaded.")
    return model


def encode_sentences(texts: List[str]) -> np.ndarray:
    model = get_sbert_model()
    embeddings = model.encode(texts, show_progress_bar=False, convert_to_numpy=True, normalize_embeddings=True)
    return embeddings