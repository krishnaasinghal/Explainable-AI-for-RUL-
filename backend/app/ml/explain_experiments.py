import json
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
import pandas as pd
import shap
from scipy.stats import spearmanr
from xgboost import XGBRegressor

from app.config import DATASET_IDS, RANDOM_STATE
from app.ml.features import add_rolling_features, get_last_cycle_features
from app.ml.preprocess import preprocess_pipeline, preprocess_test_data


ROOT = Path(__file__).resolve().parents[3]
OUTPUT = ROOT / "results" / "explainability"


def model(seed):
    return XGBRegressor(
        n_estimators=200,
        max_depth=6,
        learning_rate=0.1,
        subsample=0.8,
        colsample_bytree=0.8,
        reg_alpha=0.1,
        reg_lambda=1.0,
        random_state=seed,
        n_jobs=-1,
    )


def physical_sensor(name):
    if name.startswith("sensor_"):
        return name.split("_r")[0]
    return name


def run_explainability(datasets=None, seeds=(42, 43, 44)):
    datasets = datasets or DATASET_IDS
    results = []
    for dataset_id in datasets:
        prep = preprocess_pipeline(dataset_id)
        base_features = prep["feature_cols"]
        train_df = prep["train_df"].copy()
        train_df, all_features = add_rolling_features(
            train_df, base_features, [5, 10]
        )
        test_df, _ = preprocess_test_data(
            dataset_id, prep["scaler"], base_features
        )
        test_df, _ = add_rolling_features(test_df, base_features, [5, 10])
        test_last = get_last_cycle_features(test_df, all_features)
        X_test = test_last[all_features].fillna(0)

        seed_rankings = {}
        global_importance = {}
        sensor_importance = {}
        for seed in seeds:
            estimator = model(seed)
            estimator.fit(train_df[all_features].fillna(0), train_df["rul"])
            explainer = shap.TreeExplainer(estimator)
            values = explainer.shap_values(X_test)
            mean_abs = np.mean(np.abs(values), axis=0)
            ranked = [
                (name, float(score))
                for name, score in zip(all_features, mean_abs)
            ]
            ranked.sort(key=lambda item: item[1], reverse=True)
            seed_rankings[str(seed)] = [name for name, _ in ranked]

            sensor_scores = {}
            for name, score in zip(all_features, mean_abs):
                sensor = physical_sensor(name)
                sensor_scores[sensor] = sensor_scores.get(sensor, 0.0) + float(score)
            sensor_ranked = sorted(
                sensor_scores.items(), key=lambda item: item[1], reverse=True
            )
            global_importance[str(seed)] = ranked
            sensor_importance[str(seed)] = sensor_ranked

        base_seed = str(seeds[0])
        stability = []
        reference = seed_rankings[base_seed]
        for seed in seeds[1:]:
            comparison = seed_rankings[str(seed)]
            rank_map = {name: i + 1 for i, name in enumerate(reference)}
            comparison_map = {name: i + 1 for i, name in enumerate(comparison)}
            rank_a = [rank_map[name] for name in reference]
            rank_b = [comparison_map[name] for name in reference]
            correlation = float(spearmanr(rank_a, rank_b).statistic)
            stability.append({
                "comparison_seed": seed,
                "reference_seed": seeds[0],
                "spearman_rank_correlation": round(correlation, 6),
            })

        reference_rank = seed_rankings[base_seed]
        results.append({
            "dataset": dataset_id,
            "reference_seed": seeds[0],
            "seeds": list(seeds),
            "global_feature_importance": {
                name: float(score)
                for name, score in global_importance[base_seed][:20]
            },
            "sensor_aggregated_importance": {
                name: float(score)
                for name, score in sensor_importance[base_seed]
            },
            "seed_feature_rankings": seed_rankings,
            "explanation_stability": stability,
            "clean_vs_corrupted_rank_comparison": "[EXPERIMENT PENDING: clean-versus-corrupt SHAP stability]",
            "limitations": [
                "SHAP values explain model output, not physical causation.",
                "Correlated sensor features may make feature-level rankings ambiguous.",
                "Synthetic corruption is not a substitute for field reliability data.",
            ],
        })

    OUTPUT.mkdir(parents=True, exist_ok=True)
    document = {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "experiment": "explainability",
        "method": "SHAP TreeExplainer mean absolute values and Spearman rank correlation",
        "results": results,
    }
    (OUTPUT / "explainability.json").write_text(json.dumps(document, indent=2))
    return document


if __name__ == "__main__":
    run_explainability()
