"""
Model training pipeline for C-MAPSS RUL prediction.

Trains an XGBoost regressor per dataset, evaluates, saves model artifacts.
"""
import sys
import json
import time
import joblib
import numpy as np
import pandas as pd
from pathlib import Path
from xgboost import XGBRegressor
from sklearn.ensemble import RandomForestRegressor

# Add backend dir to path so imports work when run as script
sys.path.insert(0, str(Path(__file__).resolve().parent.parent.parent))

from app.config import MODELS_DIR, DATASET_IDS, RANDOM_STATE, RUL_CAP
from app.ml.preprocess import preprocess_pipeline, preprocess_test_data
from app.ml.features import build_features, get_last_cycle_features
from app.ml.evaluate import evaluate_model, save_metrics


def train_model(
    X_train: pd.DataFrame,
    y_train: pd.Series,
    model_type: str = "xgboost",
) -> object:
    """
    Train a RUL regression model.

    Args:
        X_train: feature matrix
        y_train: RUL labels
        model_type: 'xgboost' or 'random_forest'

    Returns:
        Trained model
    """
    if model_type == "xgboost":
        model = XGBRegressor(
            n_estimators=200,
            max_depth=6,
            learning_rate=0.1,
            subsample=0.8,
            colsample_bytree=0.8,
            reg_alpha=0.1,
            reg_lambda=1.0,
            random_state=RANDOM_STATE,
            n_jobs=-1,
        )
    elif model_type == "random_forest":
        model = RandomForestRegressor(
            n_estimators=200,
            max_depth=15,
            min_samples_split=5,
            min_samples_leaf=2,
            random_state=RANDOM_STATE,
            n_jobs=-1,
        )
    else:
        raise ValueError(f"Unknown model type: {model_type}")

    model.fit(X_train, y_train)
    return model


def train_dataset(dataset_id: str, model_type: str = "xgboost") -> dict:
    """
    Full training pipeline for one dataset.

    1. Preprocess data
    2. Engineer features
    3. Train model
    4. Evaluate on validation set
    5. Evaluate on test set
    6. Save all artifacts

    Returns:
        Dictionary of metrics and metadata.
    """
    print(f"\n{'='*70}")
    print(f"TRAINING PIPELINE: {dataset_id}")
    print(f"{'='*70}")

    start_time = time.time()

    # === STEP 1: Preprocess ===
    prep = preprocess_pipeline(dataset_id)
    train_df = prep["train_df"]
    val_df = prep["val_df"]
    base_feature_cols = prep["feature_cols"]
    scaler = prep["scaler"]
    constant_cols = prep["constant_cols"]
    metadata = prep["metadata"]

    # === STEP 2: Feature Engineering ===
    print("\nEngineering features...")
    train_df, all_feature_cols = build_features(train_df, base_feature_cols)
    val_df, _ = build_features(val_df, base_feature_cols)

    print(f"Total features: {len(all_feature_cols)}")

    # Prepare training data
    X_train = train_df[all_feature_cols]
    y_train = train_df["rul"]
    X_val = val_df[all_feature_cols]
    y_val = val_df["rul"]

    print(f"Training samples: {len(X_train)}")
    print(f"Validation samples: {len(X_val)}")

    # === STEP 3: Train ===
    print(f"\nTraining {model_type} model...")
    model = train_model(X_train, y_train, model_type)
    print("[OK] Model trained.")

    # === STEP 4: Evaluate on validation set ===
    print("\nEvaluating on validation set...")
    val_preds = model.predict(X_val)
    val_metrics = evaluate_model(y_val.values, val_preds)
    print(f"  MAE:  {val_metrics['mae']:.2f}")
    print(f"  RMSE: {val_metrics['rmse']:.2f}")
    print(f"  R2:   {val_metrics['r2']:.4f}")

    # === STEP 5: Evaluate on test set ===
    print("\nEvaluating on test set...")
    test_df, rul_true = preprocess_test_data(dataset_id, scaler, base_feature_cols)
    test_df, _ = build_features(test_df, base_feature_cols)

    # Get last-cycle features for each engine
    test_last = get_last_cycle_features(test_df, all_feature_cols)
    X_test = test_last[all_feature_cols]
    test_preds = model.predict(X_test)

    # Align predictions with ground truth
    test_engine_ids = test_last["unit_id"].values
    y_test_true = rul_true.loc[test_engine_ids].values
    y_test_capped = np.clip(y_test_true, 0, RUL_CAP)

    test_metrics = evaluate_model(y_test_true, test_preds)
    test_metrics_capped = evaluate_model(y_test_capped, test_preds)
    print(f"  MAE:  {test_metrics['mae']:.2f}")
    print(f"  RMSE: {test_metrics['rmse']:.2f}")
    print(f"  R2:   {test_metrics['r2']:.4f}")

    # === STEP 6: Save artifacts ===
    model_dir = MODELS_DIR / dataset_id
    model_dir.mkdir(parents=True, exist_ok=True)

    # Save model
    model_path = model_dir / "model.joblib"
    joblib.dump(model, model_path)
    print(f"\n[OK] Model saved: {model_path}")

    # Save scaler
    scaler_path = model_dir / "scaler.joblib"
    joblib.dump(scaler, scaler_path)

    # Save feature metadata
    feature_meta = {
        "base_features": base_feature_cols,
        "all_features": all_feature_cols,
        "constant_columns": constant_cols,
        "n_features": len(all_feature_cols),
        "model_type": model_type,
        "window_sizes": [5, 10],
        "preprocessing": metadata,
    }
    with open(model_dir / "features.json", "w") as f:
        json.dump(feature_meta, f, indent=2)

    # Save metrics
    all_metrics = {
        "dataset_id": dataset_id,
        "model_type": model_type,
        "validation": val_metrics,
        "test": test_metrics,
        "test_raw_supplied_labels": test_metrics,
        "test_capped_at_125": test_metrics_capped,
        "evaluation_protocol": {
            "validation": "engine-level 20% holdout; all held-out cycles",
            "test": "last observed test cycle per engine",
            "target_definition": "raw supplied test RUL and separately capped at 125",
            "random_seed": RANDOM_STATE,
        },
        "n_train_samples": len(X_train),
        "n_val_samples": len(X_val),
        "n_test_engines": len(test_preds),
        "training_time_seconds": round(time.time() - start_time, 2),
    }
    save_metrics(all_metrics, model_dir / "metrics.json")

    # Save evaluation data for plots
    eval_data = {
        "actual": y_test_true.tolist(),
        "actual_capped_at_125": y_test_capped.tolist(),
        "predicted": test_preds.tolist(),
        "engine_ids": test_engine_ids.tolist(),
        "errors": (test_preds - y_test_true).tolist(),
    }
    with open(model_dir / "eval_data.json", "w") as f:
        json.dump(eval_data, f)

    # Save validation evaluation data for plots
    val_eval_data = {
        "actual": y_val.tolist(),
        "predicted": val_preds.tolist(),
        "errors": (val_preds - y_val.values).tolist(),
    }
    with open(model_dir / "val_eval_data.json", "w") as f:
        json.dump(val_eval_data, f)

    elapsed = time.time() - start_time
    print(f"\n[OK] {dataset_id} pipeline complete in {elapsed:.1f}s")

    return all_metrics


def train_all(model_type: str = "xgboost"):
    """Train models for all four C-MAPSS datasets."""
    MODELS_DIR.mkdir(parents=True, exist_ok=True)

    results = {}
    for ds_id in DATASET_IDS:
        try:
            metrics = train_dataset(ds_id, model_type)
            results[ds_id] = metrics
        except Exception as e:
            print(f"\n[FAIL] Failed to train {ds_id}: {e}")
            import traceback
            traceback.print_exc()
            results[ds_id] = {"error": str(e)}

    # Save summary
    summary_path = MODELS_DIR / "training_summary.json"
    with open(summary_path, "w") as f:
        json.dump(results, f, indent=2)
    print(f"\n[OK] Training summary saved: {summary_path}")

    # Print summary
    print(f"\n{'='*70}")
    print("TRAINING SUMMARY")
    print(f"{'='*70}")
    for ds_id, m in results.items():
        if "error" in m:
            print(f"  {ds_id}: FAILED - {m['error']}")
        else:
            test = m["test"]
            print(f"  {ds_id}: MAE={test['mae']:.2f}  RMSE={test['rmse']:.2f}  R2={test['r2']:.4f}")

    return results


if __name__ == "__main__":
    train_all()
