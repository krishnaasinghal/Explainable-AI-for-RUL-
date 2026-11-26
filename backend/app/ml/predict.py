"""
Prediction module for RUL inference.

Loads saved model artifacts and makes predictions on new engine data.
"""
import joblib
import json
import numpy as np
import pandas as pd
from pathlib import Path

from app.config import MODELS_DIR
from app.ml.preprocess import load_dataset, apply_scaler
from app.ml.features import build_features


def load_model_artifacts(dataset_id: str) -> dict:
    """
    Load all saved model artifacts for a dataset.

    Returns:
        Dictionary with model, scaler, feature metadata.
    """
    model_dir = MODELS_DIR / dataset_id

    if not model_dir.exists():
        raise FileNotFoundError(
            f"No trained model found for {dataset_id}. "
            f"Run training first: python -m app.ml.train"
        )

    model = joblib.load(model_dir / "model.joblib")
    scaler = joblib.load(model_dir / "scaler.joblib")

    with open(model_dir / "features.json", "r") as f:
        feature_meta = json.load(f)

    metrics = {}
    metrics_path = model_dir / "metrics.json"
    if metrics_path.exists():
        with open(metrics_path, "r") as f:
            metrics = json.load(f)

    return {
        "model": model,
        "scaler": scaler,
        "feature_meta": feature_meta,
        "metrics": metrics,
    }


def predict_engine_rul(
    dataset_id: str,
    engine_id: int,
    artifacts: dict,
    data_split: str = "test",
) -> dict:
    """
    Predict RUL for a specific engine.

    Args:
        dataset_id: e.g. 'FD001'
        engine_id: engine unit ID
        artifacts: loaded model artifacts
        data_split: 'train' or 'test'

    Returns:
        Dictionary with prediction, health status, and engine info.
    """
    model = artifacts["model"]
    scaler = artifacts["scaler"]
    feature_meta = artifacts["feature_meta"]
    base_features = feature_meta["base_features"]
    all_features = feature_meta["all_features"]

    # Load raw data
    df = load_dataset(dataset_id, data_split)

    # Validate engine ID
    if engine_id not in df["unit_id"].unique():
        raise ValueError(
            f"Engine {engine_id} not found in {dataset_id} {data_split} data. "
            f"Available engines: {sorted(df['unit_id'].unique().tolist())}"
        )

    # Scale features
    df = apply_scaler(df, scaler, base_features)

    # Build features (rolling windows, trends)
    df, _ = build_features(df, base_features)

    # Filter to this engine
    engine_df = df[df["unit_id"] == engine_id].copy()
    engine_df = engine_df.sort_values("cycle")

    # Get the last cycle
    last_row = engine_df.iloc[[-1]]
    current_cycle = int(last_row["cycle"].values[0])

    # Prepare features
    X = last_row[all_features]

    # Predict
    predicted_rul = float(model.predict(X)[0])
    predicted_rul = max(0, predicted_rul)  # RUL can't be negative

    # Determine health status
    health_status = get_health_status(predicted_rul)

    return {
        "dataset": dataset_id,
        "engineId": engine_id,
        "currentCycle": current_cycle,
        "totalCycles": len(engine_df),
        "predictedRUL": round(predicted_rul, 1),
        "healthStatus": health_status,
    }


def predict_engine_rul_all_cycles(
    dataset_id: str,
    engine_id: int,
    artifacts: dict,
    data_split: str = "test",
) -> list:
    """
    Predict RUL for every cycle of an engine.
    Used for RUL-over-cycle visualization.
    """
    model = artifacts["model"]
    scaler = artifacts["scaler"]
    feature_meta = artifacts["feature_meta"]
    base_features = feature_meta["base_features"]
    all_features = feature_meta["all_features"]

    df = load_dataset(dataset_id, data_split)

    if engine_id not in df["unit_id"].unique():
        raise ValueError(f"Engine {engine_id} not found in {dataset_id} {data_split} data.")

    df = apply_scaler(df, scaler, base_features)
    df, _ = build_features(df, base_features)

    engine_df = df[df["unit_id"] == engine_id].sort_values("cycle")

    X = engine_df[all_features]
    predictions = model.predict(X)
    predictions = np.maximum(predictions, 0)

    result = []
    for i, (_, row) in enumerate(engine_df.iterrows()):
        result.append({
            "cycle": int(row["cycle"]),
            "predictedRUL": round(float(predictions[i]), 1),
        })

    return result


def get_health_status(rul: float) -> str:
    """Determine health status from predicted RUL."""
    if rul > 80:
        return "healthy"
    elif rul > 50:
        return "early_degradation"
    elif rul > 25:
        return "degradation"
    elif rul > 10:
        return "warning"
    else:
        return "critical"


def get_health_label(status: str) -> str:
    """Human-readable health status label."""
    labels = {
        "healthy": "Healthy",
        "early_degradation": "Early Degradation",
        "degradation": "Progressive Degradation",
        "warning": "Maintenance Warning",
        "critical": "End of Useful Life",
    }
    return labels.get(status, "Unknown")
