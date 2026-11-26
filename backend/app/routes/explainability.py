"""
Explainability routes.
"""
from fastapi import APIRouter, HTTPException
from app.config import DATASET_IDS
from app.services.shap_service import get_shap_explanation

router = APIRouter(
    prefix="/datasets/{dataset_id}/engines/{engine_id}",
    tags=["explainability"],
)


@router.get("/shap")
def shap_explanation(dataset_id: str, engine_id: int):
    """Get SHAP explanation for an engine's RUL prediction."""
    if dataset_id not in DATASET_IDS:
        raise HTTPException(status_code=404, detail=f"Dataset {dataset_id} not found")
    try:
        return get_shap_explanation(dataset_id, engine_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"SHAP explanation failed: {str(e)}",
        )
