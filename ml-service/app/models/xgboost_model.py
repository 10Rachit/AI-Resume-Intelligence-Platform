import os
from functools import lru_cache
from typing import Dict, List

import numpy as np
from xgboost import XGBRegressor

from app.config import get_settings
from app.utils.logging import logger


_FEATURE_ORDER: List[str] = [
    "sbert_sim",
    "tfidf_sim",
    "keyword_overlap",
    "skill_coverage",
    "section_completeness",
    "readability",
]


def _build_feature_vector(features: Dict[str, float]) -> np.ndarray:
    return np.array([[features.get(name, 0.0) for name in _FEATURE_ORDER]], dtype=float)


def _train_default_xgb_model(path: str, random_state: int) -> XGBRegressor:
    """
    Train a tiny, deterministic XGBoost model on a handcrafted dataset.
    This avoids shipping a huge model file while still performing
    non-trivial scoring based on the engineered features.
    """
    logger.info("Training default XGBoost ATS model...")

    # Synthetic but deterministic training data
    X = np.array(
        [
            # sbert, tfidf, kw, skill, section, readability
            [0.9, 0.9, 0.9, 0.9, 1.0, 0.9],  # excellent match
            [0.7, 0.7, 0.6, 0.7, 0.8, 0.8],  # good match
            [0.5, 0.5, 0.5, 0.5, 0.6, 0.7],  # fair
            [0.3, 0.3, 0.3, 0.3, 0.5, 0.6],  # weak
            [0.1, 0.1, 0.1, 0.1, 0.2, 0.5],  # poor
        ],
        dtype=float,
    )
    # Target ATS scores in [0, 100]
    y = np.array([95.0, 80.0, 60.0, 40.0, 20.0], dtype=float)

    model = XGBRegressor(
        objective="reg:squarederror",
        n_estimators=80,
        max_depth=3,
        learning_rate=0.1,
        subsample=1.0,
        colsample_bytree=1.0,
        random_state=random_state,
        n_jobs=1,
        verbosity=0,
    )

    model.fit(X, y)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    model.save_model(path)
    logger.info("Default XGBoost ATS model trained and saved to %s", path)
    return model


@lru_cache(maxsize=1)
def get_xgb_model() -> XGBRegressor:
    settings = get_settings()
    path = settings.XGBOOST_MODEL_PATH

    if os.path.exists(path):
        logger.info("Loading XGBoost model from %s", path)
        model = XGBRegressor()
        model.load_model(path)
        logger.info("XGBoost model loaded.")
        return model

    # If model file not present, train a small deterministic model once
    return _train_default_xgb_model(path=path, random_state=settings.RANDOM_SEED)


def predict_ats_score(features: Dict[str, float]) -> float:
    model = get_xgb_model()
    X = _build_feature_vector(features)
    pred = float(model.predict(X)[0])
    # Clamp to [0, 100]
    return float(max(0.0, min(100.0, pred)))