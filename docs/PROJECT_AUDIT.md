# Project Audit

## Audit scope

This audit is based on the repository source files, raw C-MAPSS text files,
the supplied RUL files, saved model artifacts, package manifests, and frontend
and backend startup/build checks. No original NASA dataset file was modified.

## Current architecture

- **Backend:** FastAPI, Uvicorn, Pandas, NumPy, scikit-learn, XGBoost, SHAP,
  and Joblib.
- **Frontend:** React, TypeScript, Vite, React Router, Recharts, Tailwind CSS,
  and Lucide icons.
- **Training:** `backend/app/ml/train.py` trains one XGBoost or Random Forest
  model per C-MAPSS subset.
- **Inference:** `backend/app/ml/predict.py` loads the saved model and scaler,
  applies the saved feature names, and predicts the last available test cycle.
- **Explainability:** `backend/app/ml/explain.py` uses SHAP TreeExplainer.
- **API:** FastAPI routes expose health, datasets, engine records, predictions,
  sensor data, SHAP explanations, and model metrics.
- **Dashboard:** existing pages cover dashboard, engine analysis, sensors,
  explainability, dataset exploration, model performance, and methodology.

## Existing model pipeline

1. Load one training file and one test file.
2. Compute training RUL as `final_cycle - current_cycle`, capped at 125.
3. Identify constant or near-constant columns from training data.
4. Shuffle engine IDs and split 80% into training and 20% into validation.
5. Fit `MinMaxScaler` on training-engine rows only.
6. Apply the scaler to training and validation rows.
7. Generate current values plus 5-cycle and 10-cycle rolling means and standard
   deviations.
8. Train XGBoost with 200 estimators, depth 6, learning rate 0.1,
   subsample 0.8, column subsample 0.8, `alpha=0.1`, and `lambda=1.0`.
9. Evaluate validation rows and the last observed test cycle against supplied
   test RUL labels.
10. Save model, scaler, feature metadata, metrics, and evaluation arrays.

## Dataset verification

Raw files, not documentation, are the source of truth.

| Subset | Raw train engines | Raw test engines | Train records | Test records |
|---|---:|---:|---:|---:|
| FD001 | 100 | 100 | 20,631 | 13,096 |
| FD002 | 260 | 259 | 53,759 | 33,991 |
| FD003 | 100 | 100 | 24,720 | 16,596 |
| FD004 | 249 | 248 | 61,249 | 41,214 |

The supplied RUL vectors contain 100, 259, 100, and 248 entries respectively,
matching the raw test engine counts. Supplied test RUL values may exceed 125:
11, 57, 15, and 67 engines respectively in FD001-FD004.

The NASA `readme.txt` contains a transposed inconsistency for FD004:
it describes 248 training trajectories and 249 test trajectories. The raw files
show 249 training trajectories and 248 test trajectories, and the RUL file has
248 entries. The existing training summary reports 248 test engines for FD004,
which agrees with the raw test file.

## Existing saved results

The original test metrics are preserved in
`docs/archive/original_training_summary.json` and
`docs/archive/results/`. These historical values are not recalculated or
replaced:

| Subset | Test MAE | Test RMSE | Test R2 |
|---|---:|---:|---:|
| FD001 | 14.2020 | 19.5158 | 0.7794 |
| FD002 | 20.7436 | 28.9232 | 0.7108 |
| FD003 | 16.2035 | 21.2699 | 0.7360 |
| FD004 | 22.9567 | 30.4000 | 0.6891 |
| Mean | 18.5265 | 25.0272 | 0.7288 |

## Evaluation protocol findings

- Test evaluation is performed once at the final observed cycle of every test
  engine.
- Validation currently uses every cycle from randomly selected held-out engines,
  not systematic cutoffs sampled across lifecycle positions.
- Test ground truth is supplied in raw form and is not consistently documented
  in relation to training RUL capping.
- NASA asymmetric scoring is not currently implemented.
- Repeated-seed uncertainty estimates are not currently reported.

## Data leakage risks

The engine-level split prevents row-level cross-partition leakage, and the scaler
is fitted on the training partition only. However, constant/near-constant
feature identification currently runs before the engine split and uses all
training-engine rows, including rows belonging to the later validation
partition. It must be moved after the engine split and fitted only on training
engines.

The implementation groups rolling features by engine, so cross-engine leakage
is avoided for feature windows. It does not alter future cycles with a current
cutoff outside the requested prediction history.

## Implementation bugs and inconsistencies

1. `preprocess_pipeline` identifies constant columns before splitting engines.
2. `identify_constant_columns` is based on a fixed standard-deviation threshold
   and no saved preprocessing schema distinguishes it as fitted on one
   partition.
3. Saved artifacts do not retain the engine split, low-variance feature selector,
   or full preprocessing configuration.
4. Validation is not the requested realistic cutoff protocol; it evaluates all
   held-out cycles.
5. Test evaluation does not report raw-label and capped-label metrics separately.
6. The training target is capped at 125, while some supplied test targets exceed
   125.
7. The `WINDOW_SIZES` configuration contains 5, 10, and 20, but the actual
   `build_features` default uses 5 and 10 only.
8. Documentation describes 21 sensor readings and 3 settings accurately, but
   frontend methodology and README details may not reflect implementation bugs
   or the corrected protocol.
9. The frontend health check ignores `modelLoaded` and reports model status as
   loaded whenever the API status is `ok`.
10. Pydantic schemas are not used as response models in existing routes.
11. The frontend production build fails on unused imports:
    `AlertCircle`, `Book`, and `LineChart`.
12. The existing model route only exposes primary model metrics and last-cycle
    evaluation arrays.
13. No comparison, ablation, robustness, or explanation-stability results exist
    in the repository.

## Documentation inconsistencies

- The README's machine-learning section correctly describes 5-cycle and
  10-cycle rolling features, while `config.py` also lists 20 and could be
  misread as implemented.
- The NASA readme's FD004 engine counts disagree with the raw files.
- Existing saved metrics predate any new leakage correction and must remain
  explicitly identified as historical results.
- The methodology page omits cutoff sampling, feature selection, validation
  leakage controls, target definitions, and experiment limitations.

## Recommended changes

1. Split engine IDs before fitting any feature-selection or scaling object.
2. Save selected features, scaling objects, split seed, split IDs, and feature
   configuration with each model.
3. Add raw and capped test-label evaluation reports.
4. Implement engine-level validation cutoffs and NASA asymmetric scoring.
5. Add Linear Regression and Random Forest baselines plus XGBoost comparisons.
6. Implement rolling-window ablation experiments.
7. Implement controlled Gaussian noise, dropout, individual sensor failure,
   and measurement perturbation experiments.
8. Add global/local SHAP, sensor aggregation, and clean-versus-corrupt stability.
9. Add protected result-file endpoints and Pydantic schemas.
10. Add experiment metadata and automated tests.
11. Archive historical metrics and never silently overwrite them.

## Research limitations

- C-MAPSS is a simulated dataset with synthetic sensor noise and operating
  conditions.
- Supplied test RUL values are only available at final test observations.
- Rolling features summarize the local history and may correlate strongly.
- SHAP attributions explain model output, not physical causation.
- Synthetic perturbations may create combinations not observed in operation.
- Missing observations may require model-specific imputation or masking.
- This work is not aviation-certified and must not be used for operational
  maintenance decisions.
