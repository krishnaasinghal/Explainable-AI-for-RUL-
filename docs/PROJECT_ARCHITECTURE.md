# Project Architecture

## Runtime layers

- **Frontend:** React, TypeScript, Vite, Recharts, and Lucide.
- **API:** FastAPI and Uvicorn.
- **ML:** Pandas, NumPy, scikit-learn, XGBoost, SHAP, and Joblib.
- **Storage:** C-MAPSS text files, Joblib model/scaler artifacts, JSON metrics,
  and JSON/CSV experiment results.

## Request flow

```text
React dashboard
  -> FastAPI routes
  -> prediction/dataset/SHAP services
  -> saved Joblib model and MinMaxScaler
  -> raw C-MAPSS data
```

Training and inference are separate. Prediction endpoints load existing
artifacts and do not retrain.

## Key backend modules

- `app/ml/preprocess.py`: loading, engine split, RUL, feature selection, scaling.
- `app/ml/features.py`: engine-local 5-cycle and 10-cycle rolling features.
- `app/ml/train.py`: primary XGBoost training and saved artifacts.
- `app/ml/evaluate.py`: MAE, RMSE, R2, NASA score.
- `app/ml/experiments.py`: comparison, ablation, and robustness experiments.
- `app/ml/explain.py`: SHAP local explanations.
- `app/routes/`: HTTP endpoints.
- `app/services/`: data and inference orchestration.

## Saved artifacts

Each `backend/models/FDxxx` directory contains model, scaler, feature metadata,
metrics, and evaluation arrays. Original historical metrics are preserved in
`docs/archive/`.
