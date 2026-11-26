# Implementation Report

## 1. Files inspected

The audit inspected the README, backend Python modules, frontend pages and
services, requirements and package manifests, raw C-MAPSS files, RUL vectors,
model artifacts, and saved metrics.

## 2. Files changed

Key changes include `backend/app/ml/preprocess.py`, `evaluate.py`, `train.py`,
`experiments.py`, `explain_experiments.py`, `plot_results.py`, model and dataset
routes/services, and dashboard experiment displays. Added documentation and
structured `results/` outputs are listed in this report and repository.

## 3. Bugs corrected

- Engine splitting occurs before low-variance feature selection.
- Constant feature selection and scaling are fit on training-engine IDs only.
- Rolling features are engine-local and the implemented defaults are 5 and 10.
- Sensor corruption excludes operating settings.
- Frontend unused TypeScript imports were corrected.
- FD004 engine counts use raw-file values: 249 train and 248 test.
- Raw and capped test RUL metrics are separate.

## 4. Scientific improvements

- 80/20 engine-level split with seed 42.
- NASA asymmetric metric.
- Raw supplied and capped-at-125 test targets.
- Model comparison, feature ablation, robustness, and SHAP seed stability.

## 5. Models implemented

Linear Regression, Random Forest, and XGBoost. LSTM is pending.

## 6. Experiments completed

- Primary XGBoost retraining for FD001-FD004.
- Baseline comparison for all subsets.
- Four temporal feature configurations for all subsets.
- Gaussian noise, dropout, individual physical-sensor failure, and measurement
  bias for all subsets.
- SHAP global importance, sensor aggregation, and seed 42/43/44 stability.
- JSON/CSV outputs and comparison, ablation, and robustness charts.

## 7. Experiments pending

- Repeated-seed confidence intervals beyond seed-stability analysis.
- LSTM.
- Clean-versus-corrupted SHAP ranking under paired perturbations.
- Local waterfall plot export.
- Full literature review and bibliography expansion.

## 8. Actual primary results

| Subset | MAE | RMSE | R2 |
|---|---:|---:|---:|
| FD001 | 14.7241 | 20.1067 | 0.7659 |
| FD002 | 20.7099 | 28.9916 | 0.7094 |
| FD003 | 15.4657 | 20.5105 | 0.7545 |
| FD004 | 22.9406 | 30.6105 | 0.6848 |

## 9. Backend verification

Python compilation and unit tests passed. FastAPI health, dataset, and
experiment endpoints passed.

## 10. Frontend build status

The production frontend build passed. One third-party chunk-size warning remains.

## 11. Tests

All 4 backend unit tests passed:

- engine split has no overlap;
- rolling features are engine-local;
- RUL is capped at 125;
- NASA scoring penalizes late predictions asymmetrically.

## 12. Research-paper status

The draft includes actual primary results and methodology. Literature review
and clean-versus-corrupted SHAP findings are explicitly marked pending.

## 13. Remaining limitations

- C-MAPSS is simulated.
- SHAP explains model output, not physical causation.
- Synthetic corruption may not represent real sensor behavior.
- The project is not aviation-certified.

## 14. Reproduction commands

```bash
cd backend
.venv/bin/python -m app.ml.train
.venv/bin/python -m app.ml.experiments --experiment all
.venv/bin/python -m app.ml.explain_experiments
.venv/bin/python -m app.ml.plot_results
.venv/bin/python -m unittest discover -s tests -v

cd ../frontend
npm run build
npm run dev
```
