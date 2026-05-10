from typing import Tuple

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer


def build_tfidf_vectors(
    resume_text: str,
    jd_text: str,
) -> Tuple[TfidfVectorizer, np.ndarray, np.ndarray]:
    """
    Fit TF-IDF on [resume_text, jd_text] to keep it deterministic and
    self-contained per request.
    """
    corpus = [resume_text, jd_text]
    vectorizer = TfidfVectorizer(
        lowercase=True,
        stop_words="english",
        ngram_range=(1, 2),
        max_features=5000,
    )
    matrix = vectorizer.fit_transform(corpus)
    resume_vec = matrix[0].toarray()[0]
    jd_vec = matrix[1].toarray()[0]
    return vectorizer, resume_vec, jd_vec