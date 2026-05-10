from typing import Tuple

from app.utils.nlp import (
    normalize_whitespace,
    keyword_overlap,
    skill_coverage,
    section_completeness,
    estimate_readability,
    build_feature_dict,
)


def preprocess_text_pair(resume_text: str, jd_text: str) -> Tuple[str, str]:
    """Basic normalization applied to both texts."""
    resume_clean = normalize_whitespace(resume_text)
    jd_clean = normalize_whitespace(jd_text)
    return resume_clean, jd_clean


def compute_engineered_features(
    resume_text: str,
    jd_text: str,
    sbert_sim: float,
    tfidf_sim: float,
) -> dict:
    kw = keyword_overlap(resume_text, jd_text)
    skill_cov = skill_coverage(resume_text, jd_text)
    section_comp = section_completeness(resume_text)
    readability = estimate_readability(resume_text)

    return build_feature_dict(
        sbert_sim=sbert_sim,
        tfidf_sim=tfidf_sim,
        kw_overlap=kw,
        skill_cov=skill_cov,
        section_comp=section_comp,
        readability=readability,
    )