"""
Dataset routes.
"""
from fastapi import APIRouter, HTTPException, Query
from app.config import DATASET_IDS
from app.services.dataset_service import (
    get_dataset_info,
    get_engines,
    get_dataset_page,
)

router = APIRouter(prefix="/datasets", tags=["datasets"])


@router.get("")
def list_datasets():
    """List all available C-MAPSS datasets."""
    return {"datasets": DATASET_IDS}


@router.get("/{dataset_id}")
def dataset_info(dataset_id: str):
    """Get metadata about a specific dataset."""
    if dataset_id not in DATASET_IDS:
        raise HTTPException(status_code=404, detail=f"Dataset {dataset_id} not found")
    try:
        return get_dataset_info(dataset_id)
    except FileNotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/{dataset_id}/engines")
def list_engines(dataset_id: str):
    """List all engine IDs in a dataset."""
    if dataset_id not in DATASET_IDS:
        raise HTTPException(status_code=404, detail=f"Dataset {dataset_id} not found")
    try:
        engines = get_engines(dataset_id)
        return {"dataset": dataset_id, "engines": engines, "count": len(engines)}
    except FileNotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/{dataset_id}/data")
def dataset_data(
    dataset_id: str,
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=500),
    engine_id: int = Query(None),
):
    """Get paginated raw dataset data."""
    if dataset_id not in DATASET_IDS:
        raise HTTPException(status_code=404, detail=f"Dataset {dataset_id} not found")
    try:
        return get_dataset_page(dataset_id, page, page_size, engine_id)
    except FileNotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e))
