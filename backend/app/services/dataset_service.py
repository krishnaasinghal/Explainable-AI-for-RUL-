"""
Dataset service — loading, caching, and metadata for C-MAPSS data.
"""
import pandas as pd
import numpy as np
from functools import lru_cache
from app.config import DATA_DIR, COLUMN_NAMES, SENSOR_COLUMNS, DATASET_IDS


@lru_cache(maxsize=8)
def load_raw_dataset(dataset_id: str, split: str = "test") -> pd.DataFrame:
    """Load and cache a raw (unscaled) dataset."""
    filename = f"{split}_{dataset_id}.txt"
    filepath = DATA_DIR / filename

    if not filepath.exists():
        raise FileNotFoundError(f"Dataset file not found: {filepath}")

    df = pd.read_csv(
        filepath, sep=r"\s+", header=None, names=COLUMN_NAMES, engine="python"
    )
    df["unit_id"] = df["unit_id"].astype(int)
    df["cycle"] = df["cycle"].astype(int)
    return df


def get_dataset_info(dataset_id: str) -> dict:
    """Get metadata about a dataset."""
    if dataset_id not in DATASET_IDS:
        raise ValueError(f"Invalid dataset: {dataset_id}")

    # Load both train and test
    train_df = load_raw_dataset(dataset_id, "train")
    test_df = load_raw_dataset(dataset_id, "test")

    train_engines = train_df["unit_id"].nunique()
    test_engines = test_df["unit_id"].nunique()

    cycle_stats = {
        "train_min_cycle": int(train_df["cycle"].min()),
        "train_max_cycle": int(train_df["cycle"].max()),
        "train_mean_cycles": round(
            float(train_df.groupby("unit_id")["cycle"].max().mean()), 1
        ),
        "test_min_cycle": int(test_df["cycle"].min()),
        "test_max_cycle": int(test_df["cycle"].max()),
        "test_mean_cycles": round(
            float(test_df.groupby("unit_id")["cycle"].max().mean()), 1
        ),
    }

    dataset_descriptions = {
        "FD001": {"operating_conditions": 1, "fault_modes": ["HPC degradation"]},
        "FD002": {"operating_conditions": 6, "fault_modes": ["HPC degradation"]},
        "FD003": {"operating_conditions": 1, "fault_modes": ["HPC degradation", "Fan degradation"]},
        "FD004": {"operating_conditions": 6, "fault_modes": ["HPC degradation", "Fan degradation"]},
    }

    return {
        "dataset_id": dataset_id,
        "n_train_engines": train_engines,
        "n_test_engines": test_engines,
        "n_engines": test_engines,
        "n_train_records": len(train_df),
        "n_test_records": len(test_df),
        "n_records": len(test_df),
        "n_sensors": 21,
        "n_op_settings": 3,
        "cycle_stats": cycle_stats,
        "operating_conditions": dataset_descriptions[dataset_id]["operating_conditions"],
        "fault_modes": dataset_descriptions[dataset_id]["fault_modes"],
    }


def get_engines(dataset_id: str, split: str = "test") -> list:
    """Get list of engine IDs in a dataset."""
    if dataset_id not in DATASET_IDS:
        raise ValueError(f"Invalid dataset: {dataset_id}")
    df = load_raw_dataset(dataset_id, split)
    return sorted(df["unit_id"].unique().tolist())


def get_engine_data(dataset_id: str, engine_id: int, split: str = "test") -> pd.DataFrame:
    """Get all data for a specific engine."""
    df = load_raw_dataset(dataset_id, split)
    engine_df = df[df["unit_id"] == engine_id].sort_values("cycle")

    if engine_df.empty:
        raise ValueError(
            f"Engine {engine_id} not found in {dataset_id} {split} data"
        )

    return engine_df


def get_dataset_page(
    dataset_id: str,
    page: int = 1,
    page_size: int = 50,
    engine_id: int = None,
    split: str = "test",
) -> dict:
    """Get paginated dataset data."""
    df = load_raw_dataset(dataset_id, split)

    if engine_id is not None:
        df = df[df["unit_id"] == engine_id]

    total = len(df)
    start = (page - 1) * page_size
    end = start + page_size

    page_df = df.iloc[start:end]

    data = page_df.to_dict(orient="records")
    # Round float values
    for row in data:
        for k, v in row.items():
            if isinstance(v, float):
                row[k] = round(v, 4)

    return {
        "data": data,
        "total": total,
        "page": page,
        "page_size": page_size,
    }
