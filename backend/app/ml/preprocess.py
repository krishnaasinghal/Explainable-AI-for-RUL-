"""
Data preprocessing for C-MAPSS dataset.

Handles:
- Loading space-delimited C-MAPSS text files
- Column naming
- RUL label computation
- Removing constant/near-constant sensors
- Scaling with MinMaxScaler
- Engine-level train/validation splitting
"""
import pandas as pd
import numpy as np
from sklearn.preprocessing import MinMaxScaler
from pathlib import Path
import joblib
import json
from sklearn.model_selection import train_test_split

from app.config import (
    DATA_DIR, MODELS_DIR, COLUMN_NAMES, SENSOR_COLUMNS,
    OP_SETTING_COLUMNS, RUL_CAP, VALIDATION_SPLIT, RANDOM_STATE
)


def load_dataset(dataset_id: str, split: str = "train") -> pd.DataFrame:
    """
    Load a C-MAPSS dataset file.

    Args:
        dataset_id: One of 'FD001', 'FD002', 'FD003', 'FD004'
        split: 'train' or 'test'

    Returns:
        DataFrame with proper column names.
    """
    filename = f"{split}_{dataset_id}.txt"
    filepath = DATA_DIR / filename

    if not filepath.exists():
        raise FileNotFoundError(f"Dataset file not found: {filepath}")

    # C-MAPSS files are space-delimited with no header
    df = pd.read_csv(
        filepath,
        sep=r"\s+",
        header=None,
        names=COLUMN_NAMES,
        engine="python",
    )

    # Convert types
    df["unit_id"] = df["unit_id"].astype(int)
    df["cycle"] = df["cycle"].astype(int)

    return df


def load_rul_file(dataset_id: str) -> pd.Series:
    """
    Load the ground-truth RUL file for test data.

    Each line contains the RUL for the corresponding engine's last test cycle.

    Returns:
        Series indexed 1..N with RUL values.
    """
    filepath = DATA_DIR / f"RUL_{dataset_id}.txt"
    if not filepath.exists():
        raise FileNotFoundError(f"RUL file not found: {filepath}")

    rul = pd.read_csv(filepath, sep=r"\s+", header=None, names=["rul"], engine="python")
    rul.index = rul.index + 1  # Engine IDs are 1-based
    return rul["rul"]


def compute_rul(df: pd.DataFrame) -> pd.DataFrame:
    """
    Compute RUL labels for training data.

    RUL = max_cycle_for_engine - current_cycle

    Applies RUL cap to avoid learning meaningless distinctions
    at the beginning of engine life.
    """
    df = df.copy()

    # For each engine, find the maximum cycle
    max_cycles = df.groupby("unit_id")["cycle"].max()

    # Merge and compute RUL
    df["max_cycle"] = df["unit_id"].map(max_cycles)
    df["rul"] = df["max_cycle"] - df["cycle"]
    df.drop(columns=["max_cycle"], inplace=True)

    # Apply RUL cap
    df["rul"] = df["rul"].clip(upper=RUL_CAP)

    return df


def identify_constant_columns(df: pd.DataFrame, threshold: float = 0.01) -> list:
    """
    Identify sensor columns that are constant or near-constant.

    A column is considered near-constant if its standard deviation
    relative to its range is below the threshold.
    """
    constant_cols = []
    check_cols = SENSOR_COLUMNS + OP_SETTING_COLUMNS

    for col in check_cols:
        if col not in df.columns:
            continue
        std = df[col].std()
        col_range = df[col].max() - df[col].min()

        if col_range == 0 or std < threshold:
            constant_cols.append(col)

    return constant_cols


def get_feature_columns(df: pd.DataFrame, constant_cols: list) -> list:
    """
    Get the list of feature columns after removing constant columns.
    """
    all_features = OP_SETTING_COLUMNS + SENSOR_COLUMNS
    return [c for c in all_features if c in df.columns and c not in constant_cols]


def split_engines(
    df: pd.DataFrame, val_ratio: float = VALIDATION_SPLIT, seed: int = RANDOM_STATE
) -> tuple:
    """
    Split data by engine ID to prevent temporal data leakage.

    Returns:
        (train_df, val_df)
    """
    engine_ids = np.sort(df["unit_id"].unique())
    train_ids, val_ids = train_test_split(
        engine_ids,
        test_size=val_ratio,
        random_state=seed,
        shuffle=True,
    )

    train_df = df[df["unit_id"].isin(train_ids)].copy()
    val_df = df[df["unit_id"].isin(val_ids)].copy()

    return train_df, val_df


def fit_scaler(df: pd.DataFrame, feature_cols: list) -> MinMaxScaler:
    """Fit a MinMaxScaler on the training data."""
    scaler = MinMaxScaler()
    scaler.fit(df[feature_cols])
    return scaler


def apply_scaler(df: pd.DataFrame, scaler: MinMaxScaler, feature_cols: list) -> pd.DataFrame:
    """Apply fitted scaler to data."""
    df = df.copy()
    df[feature_cols] = scaler.transform(df[feature_cols])
    return df


def preprocess_pipeline(dataset_id: str) -> dict:
    """
    Full preprocessing pipeline for a dataset.

    Returns dict with:
        - train_df, val_df: preprocessed DataFrames
        - feature_cols: list of feature column names
        - scaler: fitted MinMaxScaler
        - constant_cols: removed columns
        - metadata: dataset info
    """
    print(f"\n{'='*60}")
    print(f"Preprocessing {dataset_id}")
    print(f"{'='*60}")

    # Load raw training data, then split engines before fitting preprocessing objects
    raw_train_df = load_dataset(dataset_id, "train")
    print(f"Loaded training data: {raw_train_df.shape}")

    train_split, val_split = split_engines(raw_train_df)
    print(f"Train engines: {train_split['unit_id'].nunique()}, "
          f"Val engines: {val_split['unit_id'].nunique()}")

    # Fit constant-column selection only on training engines
    constant_cols = identify_constant_columns(train_split)
    print(f"Constant/near-constant columns: {constant_cols}")

    feature_cols = get_feature_columns(train_split, constant_cols)
    print(f"Feature columns ({len(feature_cols)}): {feature_cols}")

    # Compute RUL only after the engine-level partition is fixed
    train_split = compute_rul(train_split)
    val_split = compute_rul(val_split)
    print(f"RUL computed. Range: {train_split['rul'].min()} - {train_split['rul'].max()}")

    # Fit scaler on training split only
    scaler = fit_scaler(train_split, feature_cols)

    # Apply scaler
    train_scaled = apply_scaler(train_split, scaler, feature_cols)
    val_scaled = apply_scaler(val_split, scaler, feature_cols)

    # Dataset metadata
    metadata = {
        "dataset_id": dataset_id,
        "n_train_engines": int(train_split["unit_id"].nunique()),
        "n_val_engines": int(val_split["unit_id"].nunique()),
        "n_train_records": len(train_scaled),
        "n_val_records": len(val_scaled),
        "n_features": len(feature_cols),
        "feature_columns": feature_cols,
        "constant_columns": constant_cols,
        "rul_cap": RUL_CAP,
        "validation_split": VALIDATION_SPLIT,
        "random_seed": RANDOM_STATE,
        "train_engine_ids": sorted(int(v) for v in train_split["unit_id"].unique()),
        "val_engine_ids": sorted(int(v) for v in val_split["unit_id"].unique()),
        "preprocessing_fitted_on": "training_engine_ids_only",
        "scaler": "MinMaxScaler",
    }

    return {
        "train_df": train_scaled,
        "val_df": val_scaled,
        "feature_cols": feature_cols,
        "scaler": scaler,
        "constant_cols": constant_cols,
        "metadata": metadata,
    }


def preprocess_test_data(
    dataset_id: str, scaler: MinMaxScaler, feature_cols: list
) -> tuple:
    """
    Preprocess test data using the fitted scaler.

    Returns:
        (test_df, rul_true) where rul_true is the ground-truth RUL for
        each engine's last test observation.
    """
    test_df = load_dataset(dataset_id, "test")
    rul_true = load_rul_file(dataset_id)

    # Apply scaler
    test_df = apply_scaler(test_df, scaler, feature_cols)

    return test_df, rul_true
