import re
from collections import Counter
from typing import List, Set, Dict

import numpy as np

# Minimal English stopword list to avoid external corpora
_STOPWORDS: Set[str] = {
    "the", "and", "a", "an", "in", "on", "at", "for", "to", "of", "with",
    "is", "are", "was", "were", "be", "been", "being", "by", "or", "as",
    "from", "that", "this", "it", "its", "into", "about", "over", "such",
    "than", "then", "so", "but", "can", "will", "may", "might", "should",
    "would", "could", "have", "has", "had", "do", "does", "did"
}

# A small, curated skills vocabulary. Extend as needed.
_SKILL_VOCAB: Set[str] = {
    "python", "java", "javascript", "typescript", "node.js", "react",
    "fastapi", "django", "flask", "express", "aws", "azure", "gcp",
    "docker", "kubernetes", "postgresql", "mysql", "mongodb",
    "machine learning", "deep learning", "nlp", "xgboost",
    "pandas", "numpy", "scikit-learn", "tensorflow", "pytorch",
    "git", "ci/cd", "jira", "agile", "scrum", "rest", "graphql"
}

_SECTION_KEYWORDS = {
    "summary": ["summary", "profile", "objective"],
    "experience": ["experience", "employment", "work history", "professional experience"],
    "education": ["education", "academic"],
    "skills": ["skills", "technical skills"],
    "projects": ["projects", "personal projects", "side projects"],
}


def normalize_whitespace(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip()


def tokenize(text: str) -> List[str]:
    text = text.lower()
    # Keep words only
    tokens = re.findall(r"[a-zA-Z][a-zA-Z0-9\+\.\-]*", text)
    return tokens


def remove_stopwords(tokens: List[str]) -> List[str]:
    return [t for t in tokens if t not in _STOPWORDS]


def keyword_tokens(text: str) -> List[str]:
    return remove_stopwords(tokenize(text))


def keyword_overlap(resume_text: str, jd_text: str) -> float:
    resume_tokens = set(keyword_tokens(resume_text))
    jd_tokens = set(keyword_tokens(jd_text))

    if not jd_tokens:
        return 0.0
    return len(resume_tokens & jd_tokens) / float(len(jd_tokens))


def extract_skills(text: str) -> Set[str]:
    """Detect known skills by simple substring matching over a curated vocab."""
    text_lower = text.lower()
    found = set()
    for skill in _SKILL_VOCAB:
        if skill in text_lower:
            found.add(skill)
    return found


def skill_coverage(resume_text: str, jd_text: str) -> float:
    resume_skills = extract_skills(resume_text)
    jd_skills = extract_skills(jd_text)
    if not jd_skills:
        return 0.0
    return len(resume_skills & jd_skills) / float(len(jd_skills))


def section_completeness(resume_text: str) -> float:
    """Score from 0-1 based on presence of expected sections."""
    text_lower = resume_text.lower()
    hits = 0
    total = len(_SECTION_KEYWORDS)
    for _, keywords in _SECTION_KEYWORDS.items():
        if any(k in text_lower for k in keywords):
            hits += 1
    if total == 0:
        return 0.0
    return hits / float(total)


def estimate_readability(text: str) -> float:
    """
    Very lightweight readability proxy in [0, 1]:
    - Based on average sentence length and average word length.
    Lower values -> harder to read, higher -> easier.
    """
    text = normalize_whitespace(text)
    if not text:
        return 0.0

    sentences = re.split(r"[.!?]+", text)
    sentences = [s.strip() for s in sentences if s.strip()]
    if not sentences:
        sentences = [text]

    words = tokenize(text)
    if not words:
        return 0.0

    avg_sentence_len = len(words) / float(len(sentences))
    avg_word_len = sum(len(w) for w in words) / float(len(words))

    # Normalize heuristically:
    # - Ideal sentence length ~ 15-25 words
    # - Ideal word length ~ 4-7 characters
    sent_score = max(0.0, 1.0 - abs(avg_sentence_len - 20.0) / 40.0)
    word_score = max(0.0, 1.0 - abs(avg_word_len - 5.0) / 8.0)

    score = (sent_score + word_score) / 2.0
    return float(max(0.0, min(1.0, score)))


def top_missing_keywords(resume_text: str, jd_text: str, limit: int = 15) -> List[str]:
    jd_tokens = keyword_tokens(jd_text)
    resume_tokens = set(keyword_tokens(resume_text))

    counts = Counter(jd_tokens)
    missing = [word for word, _ in counts.most_common() if word not in resume_tokens]
    return missing[:limit]


def extract_bullets(text: str) -> List[str]:
    """
    Extract simple bullet lines from resume.
    Detects lines starting with -, *, or •.
    """
    bullets: List[str] = []
    for line in text.splitlines():
        stripped = line.strip()
        if stripped.startswith(("-", "*", "•")):
            bullets.append(stripped)
    return bullets


def rewrite_bullet_deterministic(bullet: str) -> str:
    """
    Very conservative, deterministic bullet 'rewrite':
    - Normalize bullet marker to '-'
    - Trim whitespace
    - Capitalize first character
    - Remove leading 'I ' or 'We ' if present
    Does not invent new facts or numbers.
    """
    # Normalize bullet marker
    text = bullet.lstrip("-*•").strip()
    if text.lower().startswith("i "):
        text = text[2:].strip()
    elif text.lower().startswith("we "):
        text = text[3:].strip()

    if not text:
        return "-"

    # Capitalize first character only
    text = text[0].upper() + text[1:]

    return f"- {text}"


def build_feature_dict(
    sbert_sim: float,
    tfidf_sim: float,
    kw_overlap: float,
    skill_cov: float,
    section_comp: float,
    readability: float,
) -> Dict[str, float]:
    return {
        "sbert_sim": float(sbert_sim),
        "tfidf_sim": float(tfidf_sim),
        "keyword_overlap": float(kw_overlap),
        "skill_coverage": float(skill_cov),
        "section_completeness": float(section_comp),
        "readability": float(readability),
    }