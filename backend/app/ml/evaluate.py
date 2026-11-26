"""
Model evaluation metrics for RUL prediction.
"""
import json
import numpy as np
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from pathlib import Path


def evaluate_model(y_true: np.ndarray, y_pred: np.ndarray) -> dict:
    """
    Calculate regression metrics.

    Returns:
        Dictionary with MAE, RMSE, R2, and additional statistics.
    """
    mae = mean_absolute_error(y_true, y_pred)
    rmse = np.sqrt(mean_squared_error(y_true, y_pred))
    r2 = r2_score(y_true, y_pred)

    errors = y_pred - y_true

    return {
        "mae": round(float(mae), 4),
        "rmse": round(float(rmse), 4),
        "r2": round(float(r2), 4),
        "nasa_score": round(float(nasa_score(y_true, y_pred)), 4),
        "mean_error": round(float(np.mean(errors)), 4),
        "std_error": round(float(np.std(errors)), 4),
        "median_error": round(float(np.median(errors)), 4),
        "max_overestimate": round(float(np.max(errors)), 4),
        "max_underestimate": round(float(np.min(errors)), 4),
    }


def nasa_score(y_true: np.ndarray, y_pred: np.ndarray) -> float:
    """Conventional C-MAPSS asymmetric score: late predictions are penalized more.

    Error is prediction minus truth. Negative error is an early prediction;
    positive error is a late prediction.
    """
    y_true = np.asarray(y_true, dtype=float)
    y_pred = np.asarray(y_pred, dtype=float)
    error = y_pred - y_true
    penalties = np.where(
        error < 0,
        np.exp(-error / 13.0) - 1.0,
        np.exp(error / 10.0) - 1.0,
    )
    return float(np.sum(penalties))


def save_metrics(metrics: dict, filepath: Path):
    """Save metrics to JSON file."""
    with open(filepath, "w") as f:
        json.dump(metrics, f, indent=2)
