# Explainable AI for Aircraft Engine Remaining Useful Life (RUL) Prediction

An end-to-end predictive maintenance research prototype that estimates aircraft engine Remaining Useful Life (RUL) from NASA's C-MAPSS turbofan dataset. It uses XGBoost for predictions, SHAP for per-prediction explanations, a FastAPI backend, and a React dashboard.

> **Notice:** C-MAPSS is a simulated benchmark dataset. This project is for research and demonstration only; it is not aviation-certified and must not be used for operational maintenance decisions.

## Features

- RUL predictions for all four C-MAPSS subsets (FD001-FD004)
- Sensor and engine health visualizations
- SHAP feature-contribution explanations
- Model performance metrics and evaluation plots
- FastAPI endpoints with interactive OpenAPI documentation

## Raw Dataset Counts

Counts below are verified from the text files:

| Subset | Train engines | Test engines | Train records | Test records |
|---|---:|---:|---:|---:|
| FD001 | 100 | 100 | 20,631 | 13,096 |
| FD002 | 260 | 259 | 53,759 | 33,991 |
| FD003 | 100 | 100 | 24,720 | 16,596 |
| FD004 | 249 | 248 | 61,249 | 41,214 |

## Requirements

- Python 3.10 or later
- Node.js 18 or later and npm

## Quick start

### 1. Set up the backend

From the repository root:

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment (`.venv\Scripts\activate` on Windows, or `source .venv/bin/activate` on macOS/Linux), then install dependencies:

```bash
pip install -r requirements.txt
```

The C-MAPSS data files are included in `backend/data/`. To download them again if needed, run `python data/download_data.py` from the `backend` directory. Train or regenerate the models with:

```bash
python -m app.ml.train
```

Start the API from the `backend` directory:

```bash
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

The API documentation is available at <http://localhost:8000/docs>.

### 2. Set up the frontend

In a second terminal, from the repository root:

```bash
cd frontend
npm install
```

Create `frontend/.env` with the following setting (the repository-root `.env.example` contains the same default):

```dotenv
VITE_API_URL=http://localhost:8000
```

Start the development server:

```bash
npm run dev
```

Open <http://localhost:5173>.

## Project structure

```text
backend/
  app/                 FastAPI application, API routes, and ML pipeline
  data/                C-MAPSS data and dataset download script
  models/              Trained models, scalers, feature metadata, and metrics
  requirements.txt
frontend/
  src/                 React pages, components, state, and API client
  package.json
.env.example           Example frontend API URL
README.md
```

## Updated Experimental Results

The following are newly retrained primary-XGBoost results using the corrected
engine-level 80/20 split, seed 42, and raw supplied test RUL labels:

| Subset | Test MAE | Test RMSE | Test R² |
|---|---:|---:|---:|
| FD001 | 14.7241 | 20.1067 | 0.7659 |
| FD002 | 20.7099 | 28.9916 | 0.7094 |
| FD003 | 15.4657 | 20.5105 | 0.7545 |
| FD004 | 22.9406 | 30.6105 | 0.6848 |

Model comparison, ablation, robustness, and SHAP-seed stability results are
stored in `results/`. Historical pre-correction metrics are archived under
`docs/archive/` and are not silently replaced.

## Machine-learning pipeline

- RUL is calculated as the engine's final training cycle minus its current cycle, capped at 125 cycles.
- Preprocessing removes constant sensors and fits scaling on training data.
- Rolling-window features are generated using the configured window sizes (5, 10, and 20 cycles).
- XGBoost models are trained and evaluated for each dataset subset.
- SHAP TreeExplainer provides feature contributions for individual predictions.

Pre-trained model artifacts are included under `backend/models/`. Retrain them with `python -m app.ml.train` if you want to regenerate them.

## API overview

All application endpoints use the `/api` prefix. The interactive API reference is available at `/docs` while the backend is running.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/datasets` | List datasets |
| GET | `/api/datasets/{id}` | Dataset information |
| GET | `/api/datasets/{id}/engines` | List engines |
| GET | `/api/datasets/{id}/engines/{eid}` | Engine overview |
| GET | `/api/datasets/{id}/engines/{eid}/rul` | Current RUL prediction |
| GET | `/api/datasets/{id}/engines/{eid}/rul/history` | RUL history |
| GET | `/api/datasets/{id}/engines/{eid}/sensors` | Sensor time series |
| GET | `/api/datasets/{id}/engines/{eid}/shap` | SHAP explanation |
| GET | `/api/model/metrics` | Metrics for all datasets |

## Technology

| Layer | Technologies |
|---|---|
| Machine learning | XGBoost, scikit-learn, pandas, NumPy |
| Explainability | SHAP |
| Backend | FastAPI, Uvicorn |
| Frontend | React, TypeScript, Vite |
| UI and charts | Tailwind CSS, Recharts, Lucide React |

## Dataset

NASA's C-MAPSS Turbofan Engine Degradation Simulation dataset contains engine operating settings and 21 sensor measurements across four subsets, with different operating conditions and fault modes. Dataset background and downloads are available through the [NASA Open Data Portal](https://data.nasa.gov/dataset/CMAPSS-Jet-Engine-Simulated-Data/5224bcd1-ad61-490b-93b9-2817288accb8).

## Limitations

- The data is simulated and may not represent real-world engine behavior.
- Predictions are estimates and are not guarantees of remaining service life.
- SHAP values explain model feature contributions; they do not establish physical causation.
- The project is not certified for aviation or safety-critical use.
