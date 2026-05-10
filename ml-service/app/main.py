import io
import os
import random
from typing import Any, Dict

import numpy as np
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import ValidationError
from pypdf import PdfReader
from docx import Document

from app.config import get_settings
from app.schemas.base import ErrorResponse
from app.schemas.analysis import AnalyzeRequest, AnalyzeResponse, SimilarityScores, Suggestions
from app.services.preprocessing import preprocess_text_pair, compute_engineered_features
from app.services.similarity import compute_sbert_similarity, compute_tfidf_similarity
from app.services.scoring import compute_ats_score
from app.services.suggestions import generate_suggestions
from app.utils.logging import logger


# Ensure determinism where possible
settings = get_settings()
random.seed(settings.RANDOM_SEED)
np.random.seed(settings.RANDOM_SEED)

app = FastAPI(
    title="AI Resume Intelligence ML Service",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)


# CORS – in production, scope this down
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # frontends / backend proxy will typically restrict this
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", response_model=Dict[str, Any])
def health() -> Dict[str, Any]:
    return {"status": "ok"}


def _ensure_supported_file(file: UploadFile) -> None:
    allowed_types = {
        "application/pdf",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    }
    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type: {file.content_type}. Only PDF and DOCX are supported.",
        )


def _extract_text_from_pdf(data: bytes) -> str:
    try:
        reader = PdfReader(io.BytesIO(data))
        texts = []
        for page in reader.pages:
            page_text = page.extract_text() or ""
            texts.append(page_text)
        text = "\n".join(texts)
        return text.strip()
    except Exception as exc:  # noqa: BLE001
        logger.error("Failed to parse PDF", exc_info=True)
        raise HTTPException(status_code=400, detail=f"Failed to parse PDF: {exc}")


def _extract_text_from_docx(data: bytes) -> str:
    try:
        f = io.BytesIO(data)
        document = Document(f)
        paragraphs = [p.text for p in document.paragraphs]
        text = "\n".join(paragraphs)
        return text.strip()
    except Exception as exc:  # noqa: BLE001
        logger.error("Failed to parse DOCX", exc_info=True)
        raise HTTPException(status_code=400, detail=f"Failed to parse DOCX: {exc}")


@app.post(
    "/api/v1/parse-resume",
    response_model=Dict[str, str],
    responses={400: {"model": ErrorResponse}},
)
async def parse_resume(file: UploadFile = File(...)) -> Dict[str, str]:
    """
    Parse an uploaded resume (PDF or DOCX) into plain text.
    Returns:
        {"text": "<extracted text>"}
    """
    _ensure_supported_file(file)
    raw = await file.read()

    if not raw:
        raise HTTPException(status_code=400, detail="Empty file uploaded")

    if file.content_type == "application/pdf":
        text = _extract_text_from_pdf(raw)
    else:
        # DOCX
        text = _extract_text_from_docx(raw)

    if not text:
        raise HTTPException(
            status_code=400,
            detail="Could not extract text from the uploaded file",
        )

    logger.info(
        "Parsed resume file '%s' (%s bytes) into %d characters of text",
        file.filename,
        len(raw),
        len(text),
    )

    return {"text": text}


@app.post(
    "/api/v1/analyze",
    response_model=AnalyzeResponse,
    responses={400: {"model": ErrorResponse}},
)
async def analyze_resume(request: AnalyzeRequest) -> AnalyzeResponse:
    """
    Analyze a resume text against a job description:
    - Compute Sentence-BERT cosine similarity
    - Compute TF-IDF cosine similarity
    - Engineer features (keyword overlap, skills, sections, readability)
    - Predict ATS score via XGBoost model
    - Generate deterministic improvement suggestions
    """
    try:
        req = AnalyzeRequest(**request.model_dump())
    except ValidationError as ve:
        raise HTTPException(status_code=400, detail=ve.errors()) from ve

    resume_text, jd_text = preprocess_text_pair(
        req.resume_text,
        req.job_description,
    )

    logger.info(
        "Analyzing resume (%d chars) vs JD (%d chars)",
        len(resume_text),
        len(jd_text),
    )

    sbert_sim = compute_sbert_similarity(resume_text, jd_text)
    tfidf_sim = compute_tfidf_similarity(resume_text, jd_text)
    features = compute_engineered_features(resume_text, jd_text, sbert_sim, tfidf_sim)
    ats_score = compute_ats_score(features)
    suggestions_dict = generate_suggestions(resume_text, jd_text, features)

    response = AnalyzeResponse(
        similarity=SimilarityScores(
            sbert_cosine=sbert_sim,
            tfidf_cosine=tfidf_sim,
        ),
        ats_score=ats_score,
        features=features,
        suggestions=Suggestions(
            skills_to_add=suggestions_dict["skills_to_add"],
            keywords_to_add=suggestions_dict["keywords_to_add"],
            bullet_rewrites=suggestions_dict["bullet_rewrites"],
        ),
    )

    return response