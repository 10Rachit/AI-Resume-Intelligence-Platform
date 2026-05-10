import os
from functools import lru_cache

from pydantic import BaseModel


class Settings(BaseModel):
    ENV: str = os.getenv("ENV", "development")
    HOST: str = os.getenv("HOST", "0.0.0.0")
    PORT: int = int(os.getenv("PORT", "8000"))

    # Model paths (relative to project root)
    XGBOOST_MODEL_PATH: str = os.getenv(
        "XGBOOST_MODEL_PATH", "models/xgboost_ats_model.json"
    )

    # Determinism
    RANDOM_SEED: int = int(os.getenv("RANDOM_SEED", "42"))


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()