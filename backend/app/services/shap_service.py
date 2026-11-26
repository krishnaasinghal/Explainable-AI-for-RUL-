"""
SHAP service — computes SHAP explanations for RUL predictions.
"""
from app.config import DATASET_IDS
from app.services.prediction_service import get_artifacts, is_model_loaded
from app.ml.preprocess import load_dataset, apply_scaler
from app.ml.features import build_features
from app.ml.explain import explain_prediction


def get_shap_explanation(dataset_id: str, engine_id: int) -> dict:
    """
    Compute SHAP explanation for an engine's RUL prediction.

    Returns full explanation with feature contributions, top
    positive/negative contributors, and human-readable text.
    """
    if dataset_id not in DATASET_IDS:
        raise ValueError(f"Invalid dataset: {dataset_id}")

    if not is_model_loaded(dataset_id):
        raise RuntimeError(
            f"No trained model for {dataset_id}. "
            f"Run: python -m app.ml.train"
        )

    artifacts = get_artifacts(dataset_id)
    model = artifacts["model"]
    scaler = artifacts["scaler"]
    feature_meta = artifacts["feature_meta"]
    base_features = feature_meta["base_features"]
    all_features = feature_meta["all_features"]

    # Load and preprocess engine data
    df = load_dataset(dataset_id, "test")

    if engine_id not in df["unit_id"].unique():
        raise ValueError(
            f"Engine {engine_id} not found in {dataset_id} test data"
        )

    # Apply same preprocessing as training
    df = apply_scaler(df, scaler, base_features)
    df, _ = build_features(df, base_features)

    # Get last cycle for the engine
    engine_df = df[df["unit_id"] == engine_id].sort_values("cycle")
    last_row = engine_df.iloc[[-1]]

    X_instance = last_row[all_features]

    # Compute SHAP explanation
    explanation = explain_prediction(
        model=model,
        X_instance=X_instance,
        feature_names=all_features,
        top_n=15,
    )

    explanation["dataset"] = dataset_id
    explanation["engineId"] = engine_id

    return explanation
