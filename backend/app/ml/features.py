"""
Feature engineering for C-MAPSS dataset.

Creates rolling window statistics to capture sensor degradation patterns.
"""
import pandas as pd
import numpy as np
from app.config import SENSOR_COLUMNS


def add_rolling_features(
    df: pd.DataFrame, feature_cols: list, window_sizes: list = None
) -> tuple:
    """
    Add rolling window features (mean, std) for each sensor.

    Groups by unit_id to avoid cross-engine contamination.

    Args:
        df: DataFrame with unit_id, cycle, and sensor columns
        feature_cols: base feature columns to create rolling features for
        window_sizes: list of window sizes

    Returns:
        (df_with_features, new_feature_names)
    """
    if window_sizes is None:
        window_sizes = [5, 10]

    df = df.copy()
    df = df.sort_values(["unit_id", "cycle"])

    new_cols = []

    # Only create rolling features for sensor columns (not op settings)
    sensor_features = [c for c in feature_cols if c.startswith("sensor_")]

    for w in window_sizes:
        for col in sensor_features:
            mean_col = f"{col}_rmean_{w}"
            std_col = f"{col}_rstd_{w}"

            grouped = df.groupby("unit_id")[col]

            df[mean_col] = grouped.transform(
                lambda x: x.rolling(window=w, min_periods=1).mean()
            )
            df[std_col] = grouped.transform(
                lambda x: x.rolling(window=w, min_periods=1).std().fillna(0)
            )

            new_cols.extend([mean_col, std_col])

    all_feature_cols = feature_cols + new_cols
    return df, all_feature_cols


def build_features(df: pd.DataFrame, base_feature_cols: list) -> tuple:
    """
    Full feature engineering pipeline.

    Args:
        df: preprocessed DataFrame
        base_feature_cols: original feature columns

    Returns:
        (df_with_features, all_feature_names)
    """
    df, feature_cols = add_rolling_features(df, base_feature_cols)

    # Fill any remaining NaN from rolling operations
    for col in feature_cols:
        if col in df.columns:
            df[col] = df[col].fillna(0)

    return df, feature_cols


def get_last_cycle_features(df: pd.DataFrame, feature_cols: list) -> pd.DataFrame:
    """
    Get features from the last cycle of each engine.
    Used for test-time prediction.
    """
    last_idx = df.groupby("unit_id")["cycle"].idxmax()
    return df.loc[last_idx]

