"""
Engine routes.
"""
from fastapi import APIRouter, HTTPException
from app.config import DATASET_IDS, SENSOR_COLUMNS
from app.services.dataset_service import get_engine_data
from app.services.prediction_service import predict_rul, is_model_loaded
from app.services.sensor_service import get_all_sensor_stats

router = APIRouter(prefix="/datasets/{dataset_id}/engines", tags=["engines"])


@router.get("/{engine_id}")
def engine_overview(dataset_id: str, engine_id: int):
    """Get overview of a specific engine including prediction and latest sensors."""
    if dataset_id not in DATASET_IDS:
        raise HTTPException(status_code=404, detail=f"Dataset {dataset_id} not found")

    try:
        # Get raw engine data for latest sensor values
        engine_df = get_engine_data(dataset_id, engine_id)
        last_row = engine_df.iloc[-1]

        latest_sensors = {
            s: round(float(last_row[s]), 4)
            for s in SENSOR_COLUMNS
            if s in last_row.index
        }

        result = {
            "dataset": dataset_id,
            "engineId": engine_id,
            "currentCycle": int(last_row["cycle"]),
            "totalCycles": len(engine_df),
            "latestSensors": latest_sensors,
        }

        # Add prediction if model is available
        if is_model_loaded(dataset_id):
            pred = predict_rul(dataset_id, engine_id)
            result["predictedRUL"] = pred["predictedRUL"]
            result["healthStatus"] = pred["healthStatus"]
            result["healthLabel"] = pred["healthLabel"]
        else:
            result["predictedRUL"] = None
            result["healthStatus"] = "unknown"
            result["healthLabel"] = "Model Not Loaded"

        return result

    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except FileNotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e))
