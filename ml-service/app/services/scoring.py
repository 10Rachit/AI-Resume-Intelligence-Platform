from app.models.xgboost_model import predict_ats_score


def compute_ats_score(features: dict) -> float:
    """
    Compute an overall ATS score in [0, 100] using the XGBoost model.
    """
    return predict_ats_score(features)