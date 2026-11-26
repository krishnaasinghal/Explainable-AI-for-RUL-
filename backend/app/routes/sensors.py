"""
Sensor routes.
"""
from fastapi import APIRouter, HTTPException, Query
from app.config import DATASET_IDS, SENSOR_COLUMNS
from app.services.sensor_service import (
    get_sensor_data,
    get_sensor_detail,
    get_all_sensor_stats,
)

router = APIRouter(
    prefix="/datasets/{dataset_id}/engines/{engine_id}/sensors",
    tags=["sensors"],
)


@router.get("")
def sensor_data(
    dataset_id: str,
    engine_id: int,
    sensor: str = Query(None, description="Specific sensor ID, e.g. sensor_1"),
    start_cycle: int = Query(None),
    end_cycle: int = Query(None),
):
    """Get sensor time-series data for an engine."""
    if dataset_id not in DATASET_IDS:
        raise HTTPException(status_code=404, detail=f"Dataset {dataset_id} not found")

    if sensor and sensor not in SENSOR_COLUMNS:
        raise HTTPException(status_code=400, detail=f"Invalid sensor: {sensor}")

    try:
        return get_sensor_data(
            dataset_id, engine_id, sensor, start_cycle, end_cycle
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except FileNotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/stats")
def sensor_stats(dataset_id: str, engine_id: int):
    """Get summary statistics for all sensors of an engine."""
    if dataset_id not in DATASET_IDS:
        raise HTTPException(status_code=404, detail=f"Dataset {dataset_id} not found")
    try:
        stats = get_all_sensor_stats(dataset_id, engine_id)
        return {"dataset": dataset_id, "engineId": engine_id, "sensors": stats}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/{sensor_id}")
def sensor_detail(dataset_id: str, engine_id: int, sensor_id: str):
    """Get detailed data and statistics for a specific sensor."""
    if dataset_id not in DATASET_IDS:
        raise HTTPException(status_code=404, detail=f"Dataset {dataset_id} not found")

    if sensor_id not in SENSOR_COLUMNS:
        raise HTTPException(status_code=400, detail=f"Invalid sensor: {sensor_id}")

    try:
        return get_sensor_detail(dataset_id, engine_id, sensor_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except FileNotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e))
