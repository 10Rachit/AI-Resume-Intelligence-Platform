import numpy as np
from numpy.linalg import norm

from app.models.sbert_model import encode_sentences
from app.models.tfidf_vectorizer import build_tfidf_vectors


def _cosine_similarity(a: np.ndarray, b: np.ndarray) -> float:
    denom = (norm(a) * norm(b))
    if denom == 0.0:
        return 0.0
    return float(np.dot(a, b) / denom)


def compute_sbert_similarity(resume_text: str, jd_text: str) -> float:
    embeddings = encode_sentences([resume_text, jd_text])
    resume_vec = embeddings[0]
    jd_vec = embeddings[1]
    return _cosine_similarity(resume_vec, jd_vec)


def compute_tfidf_similarity(resume_text: str, jd_text: str) -> float:
    _vectorizer, resume_vec, jd_vec = build_tfidf_vectors(resume_text, jd_text)
    return _cosine_similarity(resume_vec, jd_vec)