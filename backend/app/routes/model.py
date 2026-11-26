"""
Model routes — metrics, health check.
"""
from fastapi import APIRouter, HTTPException
from app.config import DATASET_IDS
from app.services.prediction_service import (
    get_all_metrics,
    get_eval_data,
    any_model_loaded,
)

router = APIRouter(tags=["model"])


@router.get("/health")
def health_check():
    """Health check endpoint."""
    return {
        "status": "ok",
        "modelLoaded": any_model_loaded(),
    }


@router.get("/model/metrics")
def model_metrics():
    """Get metrics for all trained models."""
    try:
        return get_all_metrics()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/model/metrics/{dataset_id}/eval_data")
def model_eval_data(dataset_id: str):
    """Get evaluation data (actual vs predicted) for a dataset."""
    if dataset_id not in DATASET_IDS:
        raise HTTPException(status_code=404, detail=f"Dataset {dataset_id} not found")
    try:
        return get_eval_data(dataset_id)
    except FileNotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e))
