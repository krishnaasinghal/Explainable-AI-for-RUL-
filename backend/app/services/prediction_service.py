"""
Prediction service — orchestrates model loading and RUL prediction.
"""
import json
from pathlib import Path
from app.config import MODELS_DIR, DATASET_IDS
from app.ml.predict import (
    load_model_artifacts,
    predict_engine_rul,
    predict_engine_rul_all_cycles,
    get_health_label,
)

# Cache for loaded model artifacts
_artifacts_cache: dict = {}


def get_artifacts(dataset_id: str) -> dict:
    """Load and cache model artifacts for a dataset."""
    if dataset_id not in _artifacts_cache:
        _artifacts_cache[dataset_id] = load_model_artifacts(dataset_id)
    return _artifacts_cache[dataset_id]


def is_model_loaded(dataset_id: str) -> bool:
    """Check if a model is available for a dataset."""
    model_dir = MODELS_DIR / dataset_id
    return (model_dir / "model.joblib").exists()


def any_model_loaded() -> bool:
    """Check if any model is available."""
    return any(is_model_loaded(ds) for ds in DATASET_IDS)


def predict_rul(dataset_id: str, engine_id: int) -> dict:
    """
    Predict RUL for an engine.

    Returns prediction with health status and label.
    """
    if dataset_id not in DATASET_IDS:
        raise ValueError(f"Invalid dataset: {dataset_id}")

    if not is_model_loaded(dataset_id):
        raise RuntimeError(
            f"No trained model for {dataset_id}. "
            f"Run: python -m app.ml.train"
        )

    artifacts = get_artifacts(dataset_id)
    result = predict_engine_rul(dataset_id, engine_id, artifacts)
    result["healthLabel"] = get_health_label(result["healthStatus"])
    return result


def predict_rul_history(dataset_id: str, engine_id: int) -> dict:
    """Get RUL predictions for every cycle of an engine."""
    if dataset_id not in DATASET_IDS:
        raise ValueError(f"Invalid dataset: {dataset_id}")

    if not is_model_loaded(dataset_id):
        raise RuntimeError(f"No trained model for {dataset_id}.")

    artifacts = get_artifacts(dataset_id)
    predictions = predict_engine_rul_all_cycles(dataset_id, engine_id, artifacts)

    return {
        "dataset": dataset_id,
        "engineId": engine_id,
        "predictions": predictions,
    }


def get_all_metrics() -> dict:
    """Get metrics for all trained datasets."""
    result = {}
    for ds_id in DATASET_IDS:
        metrics_path = MODELS_DIR / ds_id / "metrics.json"
        if metrics_path.exists():
            with open(metrics_path, "r") as f:
                result[ds_id] = json.load(f)
    return {"datasets": result}


def get_eval_data(dataset_id: str) -> dict:
    """Get evaluation data (actual vs predicted) for a dataset."""
    eval_path = MODELS_DIR / dataset_id / "eval_data.json"
    if not eval_path.exists():
        raise FileNotFoundError(f"No evaluation data for {dataset_id}")

    with open(eval_path, "r") as f:
        data = json.load(f)
    data["dataset_id"] = dataset_id
    return data
