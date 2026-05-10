from typing import Dict, List

from app.utils.nlp import (
    extract_skills,
    top_missing_keywords,
    extract_bullets,
    rewrite_bullet_deterministic,
)


def suggest_skills_to_add(resume_text: str, jd_text: str) -> List[str]:
    resume_skills = extract_skills(resume_text)
    jd_skills = extract_skills(jd_text)
    missing = sorted(jd_skills - resume_skills)
    return list(missing)


def suggest_keywords_to_add(resume_text: str, jd_text: str) -> List[str]:
    return top_missing_keywords(resume_text, jd_text, limit=15)


def suggest_bullet_rewrites(resume_text: str, limit: int = 5) -> List[str]:
    bullets = extract_bullets(resume_text)
    rewrites: List[str] = []
    for bullet in bullets:
        rewritten = rewrite_bullet_deterministic(bullet)
        if rewritten != bullet:
            rewrites.append(f"{bullet} -> {rewritten}")
        else:
            # Even if identical, we can still propose normalized version
            rewrites.append(f"{bullet} -> {rewritten}")
        if len(rewrites) >= limit:
            break
    return rewrites


def generate_suggestions(
    resume_text: str,
    job_text: str,
    features: Dict[str, float],
) -> Dict[str, List[str]]:
    """
    Deterministic, rule-based suggestions:
    - Skills present in JD but missing in resume
    - Frequent JD keywords missing in resume
    - Conservative bullet rewrites without inventing facts
    """
    skills_to_add = suggest_skills_to_add(resume_text, job_text)
    keywords_to_add = suggest_keywords_to_add(resume_text, job_text)
    bullet_rewrites = suggest_bullet_rewrites(resume_text, limit=5)

    # Optionally, you could condition suggestions based on feature thresholds,
    # but keep everything deterministic and rule-based.
    return {
        "skills_to_add": skills_to_add,
        "keywords_to_add": keywords_to_add,
        "bullet_rewrites": bullet_rewrites,
    }