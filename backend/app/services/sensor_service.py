"""
Sensor service — sensor data retrieval and trend analysis.
"""
import numpy as np
import pandas as pd
from app.config import SENSOR_COLUMNS
from app.services.dataset_service import get_engine_data


def get_sensor_data(
    dataset_id: str,
    engine_id: int,
    sensor: str = None,
    start_cycle: int = None,
    end_cycle: int = None,
    split: str = "test",
) -> dict:
    """
    Get sensor time-series data for an engine.

    Args:
        dataset_id: dataset identifier
        engine_id: engine unit ID
        sensor: specific sensor (e.g., 'sensor_1') or None for all
        start_cycle: optional start cycle filter
        end_cycle: optional end cycle filter
        split: 'train' or 'test'

    Returns:
        Dictionary with sensor time-series data.
    """
    engine_df = get_engine_data(dataset_id, engine_id, split)

    # Apply cycle range filter
    if start_cycle is not None:
        engine_df = engine_df[engine_df["cycle"] >= start_cycle]
    if end_cycle is not None:
        engine_df = engine_df[engine_df["cycle"] <= end_cycle]

    sensors_to_include = [sensor] if sensor else SENSOR_COLUMNS

    result = {}
    for s in sensors_to_include:
        if s not in engine_df.columns:
            continue
        result[s] = [
            {"cycle": int(row["cycle"]), "value": round(float(row[s]), 4)}
            for _, row in engine_df.iterrows()
        ]

    return {
        "dataset": dataset_id,
        "engineId": engine_id,
        "sensors": result,
    }


def get_sensor_detail(
    dataset_id: str, engine_id: int, sensor_id: str, split: str = "test"
) -> dict:
    """
    Get detailed statistics for a specific sensor.

    Calculates: current, mean, min, max, std, trend, recent change, volatility.
    """
    engine_df = get_engine_data(dataset_id, engine_id, split)

    if sensor_id not in engine_df.columns:
        raise ValueError(f"Sensor {sensor_id} not found")

    values = engine_df[sensor_id].values
    cycles = engine_df["cycle"].values

    # Basic stats
    current = float(values[-1])
    mean = float(np.mean(values))
    min_val = float(np.min(values))
    max_val = float(np.max(values))
    std = float(np.std(values))

    # Trend analysis (last 20% of data)
    n_recent = max(5, len(values) // 5)
    recent_values = values[-n_recent:]

    # Compute trend via linear regression slope
    if len(recent_values) >= 3:
        t = np.arange(len(recent_values))
        try:
            slope = np.polyfit(t, recent_values, 1)[0]
        except (np.linalg.LinAlgError, ValueError):
            slope = 0.0
    else:
        slope = 0.0

    # Determine trend label
    range_val = max_val - min_val
    if range_val > 0:
        normalized_slope = abs(slope) / range_val
    else:
        normalized_slope = 0

    if normalized_slope < 0.001:
        trend = "Stable"
    elif slope > 0:
        trend = "Increasing"
    else:
        trend = "Decreasing"

    # Volatility (coefficient of variation of recent values)
    if mean != 0:
        recent_cv = float(np.std(recent_values) / abs(np.mean(recent_values)))
    else:
        recent_cv = 0

    if recent_cv > 0.1:
        trend = "Highly Variable"
        volatility = "High"
    elif recent_cv > 0.02:
        volatility = "Medium"
    else:
        volatility = "Low"

    # Recent change (last value vs mean of last 5)
    if len(values) >= 5:
        recent_mean = float(np.mean(values[-5:]))
        earlier_mean = float(np.mean(values[-10:-5])) if len(values) >= 10 else mean
        recent_change = round(recent_mean - earlier_mean, 4)
    else:
        recent_change = 0.0

    # Determine status
    if trend == "Highly Variable":
        status = "warning"
    elif trend == "Stable":
        status = "normal"
    elif trend == "Increasing" or trend == "Decreasing":
        if normalized_slope > 0.01:
            status = "attention"
        else:
            status = "normal"
    else:
        status = "normal"

    # Time-series data
    data = [
        {"cycle": int(c), "value": round(float(v), 4)}
        for c, v in zip(cycles, values)
    ]

    return {
        "dataset": dataset_id,
        "engineId": engine_id,
        "sensorId": sensor_id,
        "data": data,
        "stats": {
            "current": round(current, 4),
            "mean": round(mean, 4),
            "min": round(min_val, 4),
            "max": round(max_val, 4),
            "std": round(std, 4),
            "trend": trend,
            "recentChange": recent_change,
            "volatility": volatility,
            "status": status,
            "slope": round(float(slope), 6),
        },
    }


def get_all_sensor_stats(
    dataset_id: str, engine_id: int, split: str = "test"
) -> list:
    """Get summary stats for all sensors of an engine."""
    result = []
    for sensor in SENSOR_COLUMNS:
        try:
            detail = get_sensor_detail(dataset_id, engine_id, sensor, split)
            result.append({
                "sensorId": sensor,
                **detail["stats"],
            })
        except Exception:
            continue
    return result
