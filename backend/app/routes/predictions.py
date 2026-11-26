"""
Prediction routes.
"""
from fastapi import APIRouter, HTTPException
from app.config import DATASET_IDS
from app.services.prediction_service import predict_rul, predict_rul_history

router = APIRouter(prefix="/datasets/{dataset_id}/engines/{engine_id}", tags=["predictions"])


@router.get("/rul")
def get_rul_prediction(dataset_id: str, engine_id: int):
    """Predict RUL for a specific engine."""
    if dataset_id not in DATASET_IDS:
        raise HTTPException(status_code=404, detail=f"Dataset {dataset_id} not found")
    try:
        return predict_rul(dataset_id, engine_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")


@router.get("/rul/history")
def get_rul_history(dataset_id: str, engine_id: int):
    """Get RUL predictions for every cycle of an engine."""
    if dataset_id not in DATASET_IDS:
        raise HTTPException(status_code=404, detail=f"Dataset {dataset_id} not found")
    try:
        return predict_rul_history(dataset_id, engine_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")
