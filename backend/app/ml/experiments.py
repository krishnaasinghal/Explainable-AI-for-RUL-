"""
Reproducible model-comparison, ablation, and sensor-corruption experiments.

Primary model artifacts are not overwritten by this module. Results are written
under the repository-level ``results`` directory.
"""
import csv
import json
import time
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import LinearRegression
from xgboost import XGBRegressor

from app.config import DATASET_IDS, RANDOM_STATE, RUL_CAP
from app.ml.evaluate import evaluate_model
from app.ml.features import add_rolling_features, get_last_cycle_features
from app.ml.preprocess import (
    apply_scaler,
    load_rul_file,
    preprocess_pipeline,
    preprocess_test_data,
)


RESULTS_DIR = Path(__file__).resolve().parents[3] / "results"


def xgb_model(seed: int):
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


def make_model(model_type: str, seed: int):
    if model_type == "linear_regression":
        return LinearRegression()
    if model_type == "random_forest":
        return RandomForestRegressor(
            n_estimators=200,
            max_depth=15,
            min_samples_split=5,
            min_samples_leaf=2,
            random_state=seed,
            n_jobs=-1,
        )
    if model_type == "xgboost":
        return xgb_model(seed)
    raise ValueError(f"Unsupported model type: {model_type}")


def write_json_csv(rows: list, directory: Path, stem: str):
    directory.mkdir(parents=True, exist_ok=True)
    metadata = {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "random_seed": RANDOM_STATE,
        "results": rows,
    }
    (directory / f"{stem}.json").write_text(json.dumps(metadata, indent=2))
    if rows:
        fieldnames = list(rows[0].keys())
        with (directory / f"{stem}.csv").open("w", newline="") as handle:
            writer = csv.DictWriter(handle, fieldnames=fieldnames)
            writer.writeheader()
            writer.writerows(rows)


def run_model_comparison(seed: int = RANDOM_STATE, datasets=None):
    datasets = datasets or DATASET_IDS
    rows = []
    for dataset_id in datasets:
        prep = preprocess_pipeline(dataset_id)
        train_df = prep["train_df"]
        val_df = prep["val_df"]
        base_features = prep["feature_cols"]
        train_df, all_features = add_rolling_features(
            train_df, base_features, prep.get("window_sizes", [5, 10])
        )
        val_df, _ = add_rolling_features(
            val_df, base_features, prep.get("window_sizes", [5, 10])
        )
        test_df, rul_true = preprocess_test_data(
            dataset_id, prep["scaler"], base_features
        )
        test_df, _ = add_rolling_features(test_df, base_features, [5, 10])
        test_last = get_last_cycle_features(test_df, all_features)

        X_train = train_df[all_features].fillna(0)
        y_train = train_df["rul"]
        X_val = val_df[all_features].fillna(0)
        y_val = val_df["rul"]
        X_test = test_last[all_features].fillna(0)
        y_test_raw = rul_true.loc[test_last["unit_id"].values].to_numpy()
        y_test_capped = np.clip(y_test_raw, 0, RUL_CAP)

        for model_type in ("linear_regression", "random_forest", "xgboost"):
            model = make_model(model_type, seed)
            started = time.perf_counter()
            model.fit(X_train, y_train)
            training_time = time.perf_counter() - started
            started = time.perf_counter()
            val_pred = model.predict(X_val)
            test_pred = np.maximum(model.predict(X_test), 0)
            prediction_time = time.perf_counter() - started
            raw = evaluate_model(y_test_raw, test_pred)
            capped = evaluate_model(y_test_capped, test_pred)
            val_metrics = evaluate_model(y_val.to_numpy(), val_pred)
            rows.append({
                "dataset": dataset_id,
                "model": model_type,
                "seed": seed,
                "feature_config": "current_plus_5_10_rolling",
                "target": "raw_supplied_test_rul",
                "val_mae": val_metrics["mae"],
                "val_rmse": val_metrics["rmse"],
                "val_r2": val_metrics["r2"],
                "val_nasa_score": val_metrics["nasa_score"],
                "test_mae": raw["mae"],
                "test_rmse": raw["rmse"],
                "test_r2": raw["r2"],
                "test_nasa_score": raw["nasa_score"],
                "test_capped_mae": capped["mae"],
                "test_capped_rmse": capped["rmse"],
                "test_capped_r2": capped["r2"],
                "test_capped_nasa_score": capped["nasa_score"],
                "training_time_seconds": round(training_time, 4),
                "prediction_time_seconds": round(prediction_time, 4),
            })

    directory = RESULTS_DIR / "model_comparison"
    write_json_csv(rows, directory, "model_comparison")
    experiment = {
        "experiment": "model_comparison",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "seed": seed,
        "datasets": list(datasets),
        "models": ["linear_regression", "random_forest", "xgboost"],
        "test_protocol": "last observed cycle per test engine",
        "target_protocol": "raw supplied RUL and capped-at-125",
    }
    (directory / "experiment_metadata.json").write_text(json.dumps(experiment, indent=2))
    return rows


def run_feature_ablation(seed: int = RANDOM_STATE, datasets=None):
    datasets = datasets or DATASET_IDS
    configurations = [
        ("current_only", []),
        ("current_plus_5", [5]),
        ("current_plus_10", [10]),
        ("current_plus_5_10", [5, 10]),
    ]
    rows = []
    for dataset_id in datasets:
        prep = preprocess_pipeline(dataset_id)
        base_features = prep["feature_cols"]
        test_df, rul_true = preprocess_test_data(
            dataset_id, prep["scaler"], base_features
        )
        for config_name, window_sizes in configurations:
            train_df = prep["train_df"].copy()
            train_df, all_features = add_rolling_features(
                train_df, base_features, window_sizes
            )
            val_df = prep["val_df"].copy()
            val_df, _ = add_rolling_features(val_df, base_features, window_sizes)
            test_copy = test_df.copy()
            test_copy, _ = add_rolling_features(
                test_copy, base_features, window_sizes
            )
            test_last = get_last_cycle_features(test_copy, all_features)

            model = xgb_model(seed)
            started = time.perf_counter()
            model.fit(
                train_df[all_features].fillna(0),
                train_df["rul"],
            )
            training_time = time.perf_counter() - started
            test_pred = np.maximum(
                model.predict(test_last[all_features].fillna(0)),
                0,
            )
            y_test = rul_true.loc[test_last["unit_id"].values].to_numpy()
            val_pred = model.predict(val_df[all_features].fillna(0))
            val_metrics = evaluate_model(val_df["rul"].to_numpy(), val_pred)
            raw = evaluate_model(y_test, test_pred)
            capped = evaluate_model(np.clip(y_test, 0, RUL_CAP), test_pred)
            rows.append({
                "dataset": dataset_id,
                "model": "xgboost",
                "feature_config": config_name,
                "window_sizes": ",".join(str(v) for v in window_sizes),
                "seed": seed,
                "val_mae": val_metrics["mae"],
                "val_nasa_score": val_metrics["nasa_score"],
                "test_mae": raw["mae"],
                "test_rmse": raw["rmse"],
                "test_r2": raw["r2"],
                "test_nasa_score": raw["nasa_score"],
                "test_capped_mae": capped["mae"],
                "training_time_seconds": round(training_time, 4),
            })

    directory = RESULTS_DIR / "ablation"
    write_json_csv(rows, directory, "ablation")
    return rows


def apply_gaussian_noise(
    df: pd.DataFrame, severity: str, sensor_columns: list, seed: int
) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    factors = {"low": 0.01, "medium": 0.05, "high": 0.10}
    factor = factors[severity]
    corrupt = df.copy()
    for column in sensor_columns:
        sigma = float(corrupt[column].std(ddof=0)) * factor
        corrupt[column] = corrupt[column] + rng.normal(0.0, sigma, len(corrupt))
    return corrupt


def apply_dropout(
    df: pd.DataFrame, missing_fraction: float, sensor_columns: list, seed: int
) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    corrupt = df.copy()
    corrupt[sensor_columns] = corrupt[sensor_columns].astype(float)
    mask = rng.random(corrupt[sensor_columns].shape) < missing_fraction
    corrupt.loc[:, sensor_columns] = corrupt[sensor_columns].mask(mask)
    corrupt[sensor_columns] = (
        corrupt.groupby("unit_id", sort=False)[sensor_columns]
        .ffill()
        .fillna(0.0)
    )
    return corrupt


def apply_sensor_failure(
    df: pd.DataFrame, sensor_name: str
) -> pd.DataFrame:
    corrupt = df.copy()
    corrupt[sensor_name] = np.nan
    return corrupt


def apply_measurement_bias(
    df: pd.DataFrame, severity: str, sensor_columns: list, seed: int
) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    factors = {"low": 0.02, "medium": 0.05, "high": 0.10}
    factor = factors[severity]
    corrupt = df.copy()
    for column in sensor_columns:
        std = float(corrupt[column].std(ddof=0))
        signed_bias = rng.choice([-1.0, 1.0]) * factor * std
        corrupt[column] = corrupt[column] + signed_bias
    return corrupt


def run_robustness(seed: int = RANDOM_STATE, datasets=None):
    datasets = datasets or DATASET_IDS
    rows = []
    from app.ml.preprocess import load_dataset

    for dataset_id in datasets:
        prep = preprocess_pipeline(dataset_id)
        base_features = prep["feature_cols"]
        sensor_columns = [c for c in base_features if c.startswith("sensor_")]
        train_df = prep["train_df"].copy()
        train_df, all_features = add_rolling_features(
            train_df, base_features, [5, 10]
        )
        model = xgb_model(seed)
        model.fit(train_df[all_features].fillna(0), train_df["rul"])

        clean_df = load_dataset(dataset_id, "test")
        rul_true = load_rul_file(dataset_id)

        experiment_copies = [("gaussian", "clean", 0.0, clean_df)]
        for severity in ("low", "medium", "high"):
            experiment_copies.append(
                ("gaussian", severity, {"low": 0.01, "medium": 0.05, "high": 0.10}[severity],
                 apply_gaussian_noise(clean_df, severity, sensor_columns, seed))
            )
        for fraction in (0.05, 0.10, 0.20):
            experiment_copies.append(
                ("dropout", f"{int(fraction*100)}%", fraction,
                 apply_dropout(clean_df, fraction, sensor_columns, seed))
            )
        for sensor_name in sensor_columns[:3]:
            experiment_copies.append(
                ("individual_sensor_failure", sensor_name, 1.0,
                 apply_sensor_failure(clean_df, sensor_name))
            )
        for severity in ("low", "medium", "high"):
            experiment_copies.append(
                ("measurement_bias", severity, {"low": 0.02, "medium": 0.05, "high": 0.10}[severity],
                 apply_measurement_bias(clean_df, severity, sensor_columns, seed))
            )

        for corruption_type, level, severity, corrupt_df in experiment_copies:
            corrupt_df = apply_scaler(corrupt_df, prep["scaler"], base_features)
            if corruption_type == "individual_sensor_failure":
                # Zero is the fitted MinMax training minimum; no test/future
                # observations are used to impute the failed channel.
                corrupt_df[level] = corrupt_df[level].fillna(0.0)
            corrupt_df, _ = add_rolling_features(
                corrupt_df, base_features, [5, 10]
            )
            corrupt_last = get_last_cycle_features(corrupt_df, all_features)
            predictions = np.maximum(
                model.predict(corrupt_last[all_features].fillna(0)),
                0,
            )
            y_raw = rul_true.loc[corrupt_last["unit_id"].values].to_numpy()
            metrics = evaluate_model(y_raw, predictions)
            capped = evaluate_model(np.clip(y_raw, 0, RUL_CAP), predictions)
            rows.append({
                "dataset": dataset_id,
                "model": "xgboost",
                "corruption_type": corruption_type,
                "level": str(level),
                "severity": severity,
                "seed": seed,
                "missing_treatment": (
                    "engine-local forward fill followed by 0.0 for leading missing values"
                    if corruption_type == "dropout"
                    else "fitted MinMax training minimum for failed sensor"
                    if corruption_type == "individual_sensor_failure"
                    else "none"
                ),
                "test_mae": metrics["mae"],
                "test_rmse": metrics["rmse"],
                "test_r2": metrics["r2"],
                "test_nasa_score": metrics["nasa_score"],
                "test_capped_mae": capped["mae"],
                "test_capped_nasa_score": capped["nasa_score"],
            })

    directory = RESULTS_DIR / "robustness"
    write_json_csv(rows, directory, "robustness")
    experiment = {
        "experiment": "sensor_robustness",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "seed": seed,
        "datasets": list(datasets),
        "corruption_types": [
            "clean",
            "gaussian_noise",
            "dropout",
            "individual_sensor_failure",
            "measurement_bias",
        ],
        "missing_treatment": "engine-local forward fill; zero fill for leading missing values",
        "rolling_features": "generated after corruption",
        "limitation": "synthetic perturbations may create sensor combinations not observed in operation",
    }
    (directory / "experiment_metadata.json").write_text(
        json.dumps(experiment, indent=2)
    )
    return rows


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description="Run C-MAPSS research experiments")
    parser.add_argument(
        "--experiment",
        choices=["comparison", "ablation", "robustness", "all"],
        default="all",
    )
    parser.add_argument("--datasets", nargs="*", default=None)
    parser.add_argument("--seed", type=int, default=RANDOM_STATE)
    args = parser.parse_args()

    if args.experiment in ("comparison", "all"):
        run_model_comparison(args.seed, args.datasets)
    if args.experiment in ("ablation", "all"):
        run_feature_ablation(args.seed, args.datasets)
    if args.experiment in ("robustness", "all"):
        run_robustness(args.seed, args.datasets)
