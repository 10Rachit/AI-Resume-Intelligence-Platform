from typing import Dict, List

from pydantic import BaseModel, Field


class AnalyzeRequest(BaseModel):
    resume_text: str = Field(..., min_length=10)
    job_description: str = Field(..., min_length=10)


class SimilarityScores(BaseModel):
    sbert_cosine: float
    tfidf_cosine: float


class Suggestions(BaseModel):
    skills_to_add: List[str]
    keywords_to_add: List[str]
    bullet_rewrites: List[str]


class AnalyzeResponse(BaseModel):
    similarity: SimilarityScores
    ats_score: float
    features: Dict[str, float]
    suggestions: Suggestions