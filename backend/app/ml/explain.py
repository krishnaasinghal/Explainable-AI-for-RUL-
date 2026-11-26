"""
SHAP explainability for RUL predictions.

Uses SHAP TreeExplainer for XGBoost/tree-based models.
Generates per-engine explanations with feature contributions.
"""
import shap
import numpy as np
import pandas as pd
import joblib
import json
from pathlib import Path
from app.config import MODELS_DIR


def get_explainer(model, X_background: pd.DataFrame = None):
    """
    Create a SHAP explainer for the model.

    Uses TreeExplainer for tree-based models (XGBoost, RandomForest).
    """
    try:
        explainer = shap.TreeExplainer(model)
    except Exception:
        # Fallback to KernelExplainer with background sample
        if X_background is not None:
            bg = shap.sample(X_background, min(100, len(X_background)))
            explainer = shap.KernelExplainer(model.predict, bg)
        else:
            raise
    return explainer


def compute_shap_values(
    explainer, X: pd.DataFrame
) -> tuple:
    """
    Compute SHAP values for given features.

    Returns:
        (shap_values, base_value) where shap_values is array-like
        and base_value is the expected model output.
    """
    shap_result = explainer(X)

    shap_values = shap_result.values
    base_values = shap_result.base_values

    # Handle different SHAP output shapes
    if isinstance(base_values, np.ndarray):
        if base_values.ndim > 0:
            base_value = float(base_values[0])
        else:
            base_value = float(base_values)
    else:
        base_value = float(base_values)

    return shap_values, base_value


def explain_prediction(
    model,
    X_instance: pd.DataFrame,
    feature_names: list,
    top_n: int = 10,
) -> dict:
    """
    Generate a full SHAP explanation for a single engine prediction.

    Args:
        model: trained model
        X_instance: feature values for the engine (1 row DataFrame)
        feature_names: list of feature names
        top_n: number of top contributors to return

    Returns:
        Dictionary with prediction, base value, feature contributions,
        and human-readable explanation.
    """
    explainer = get_explainer(model)
    shap_values, base_value = compute_shap_values(explainer, X_instance)

    # Get the SHAP values for this instance
    if shap_values.ndim > 1:
        instance_shap = shap_values[0]
    else:
        instance_shap = shap_values

    prediction = float(model.predict(X_instance)[0])

    # Build feature contributions list
    feature_values = X_instance.values[0] if hasattr(X_instance, 'values') else X_instance[0]
    contributions = []
    for i, fname in enumerate(feature_names):
        contributions.append({
            "name": fname,
            "value": round(float(feature_values[i]), 4),
            "shapValue": round(float(instance_shap[i]), 4),
            "absShapValue": round(abs(float(instance_shap[i])), 4),
            "direction": "positive" if instance_shap[i] > 0 else "negative",
        })

    # Sort by absolute SHAP value
    contributions.sort(key=lambda x: x["absShapValue"], reverse=True)

    # Top contributors
    top_features = contributions[:top_n]

    # Separate positive and negative contributors
    positive_contributors = [
        c for c in contributions if c["direction"] == "positive"
    ][:5]
    negative_contributors = [
        c for c in contributions if c["direction"] == "negative"
    ][:5]

    # Generate human-readable explanation
    explanation_text = generate_explanation(
        prediction, base_value, top_features,
        positive_contributors, negative_contributors
    )

    return {
        "predictedRUL": round(prediction, 1),
        "baseValue": round(base_value, 1),
        "features": top_features,
        "allFeatures": contributions,
        "positiveContributors": positive_contributors,
        "negativeContributors": negative_contributors,
        "explanationText": explanation_text,
    }


def generate_explanation(
    predicted_rul: float,
    base_value: float,
    top_features: list,
    positive: list,
    negative: list,
) -> str:
    """
    Generate a human-readable explanation from SHAP values.

    Does NOT make unsupported physical claims about engine components.
    """
    lines = []

    lines.append(
        f"Estimated Remaining Useful Life: {predicted_rul:.0f} cycles."
    )
    lines.append("")

    if predicted_rul < base_value:
        diff = base_value - predicted_rul
        lines.append(
            f"The predicted RUL is {diff:.0f} cycles below the baseline "
            f"expectation of {base_value:.0f} cycles, indicating accelerated "
            f"degradation patterns in the sensor readings."
        )
    else:
        diff = predicted_rul - base_value
        lines.append(
            f"The predicted RUL is {diff:.0f} cycles above the baseline "
            f"expectation of {base_value:.0f} cycles, suggesting the engine "
            f"sensor readings are within relatively healthy ranges."
        )
    lines.append("")

    # Top influencing features
    if top_features:
        feature_names = [f["name"] for f in top_features[:3]]
        names_str = ", ".join(feature_names[:-1])
        if len(feature_names) > 1:
            names_str += f" and {feature_names[-1]}"
        else:
            names_str = feature_names[0]

        lines.append(
            f"The prediction was most strongly influenced by {names_str}."
        )
        lines.append("")

    # Negative contributors (reducing RUL)
    if negative:
        neg_names = [f["name"] for f in negative[:3]]
        lines.append(
            f"Factors reducing the estimated RUL: "
            f"{', '.join(neg_names)}. "
            f"These sensor readings contributed negatively to the RUL prediction."
        )
        lines.append("")

    # Positive contributors (increasing RUL)
    if positive:
        pos_names = [f["name"] for f in positive[:3]]
        lines.append(
            f"Factors supporting a longer RUL estimate: "
            f"{', '.join(pos_names)}. "
            f"These sensor readings contributed positively to the RUL prediction."
        )

    return "\n".join(lines)
