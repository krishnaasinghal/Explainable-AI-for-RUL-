# Explainable and Robust Aircraft Engine Remaining Useful Life Prediction: A Multi-Subset Evaluation of Prediction Accuracy, Sensor Reliability, and Explanation Stability

**Status:** Draft based on source code and executed experiments. Unexecuted or
literature-dependent statements are explicitly marked.

## Abstract

This draft evaluates C-MAPSS aircraft-engine remaining useful-life (RUL)
prediction using an engine-level train/validation split and a separate test
evaluation. The primary model is XGBoost; Linear Regression and Random Forest
were also executed as baselines, and four rolling-feature configurations were
evaluated. Sensor corruption experiments measure Gaussian noise, dropout,
individual sensor failure, and measurement bias. SHAP is used for local and
global model attribution, with explanation ranking stability measured across
model seeds.

For newly retrained seed-42 XGBoost models with raw supplied test labels,
test MAE/RMSE/R² was 14.7241/20.1067/0.7659 for FD001,
20.7099/28.9916/0.7094 for FD002, 15.4657/20.5105/0.7545 for FD003,
and 22.9406/30.6105/0.6848 for FD004.

## Keywords

Remaining Useful Life, C-MAPSS, XGBoost, Random Forest, SHAP, Prognostics,
Sensor Robustness, Engine-level validation

## 1. Introduction

Aircraft-engine prognostics estimate the remaining operating cycles before
failure. C-MAPSS provides simulated run-to-failure trajectories with operating
settings and sensor measurements.

## 2. Problem Statement

The problem is to predict RUL from historical sensor observations while
preventing engine-level leakage and reporting accuracy under realistic sensor
degradation.

## 3. Literature Review

**Provisional status:** Formal peer-reviewed literature verification remains
incomplete. The verified C-MAPSS source is Saxena et al. [@saxena2008damage].
XGBoost and SHAP should not be described as novel without a completed literature
comparison.

## 4. Research Gap

[LITERATURE REVIEW PENDING: compare verified studies on C-MAPSS tree models,
SHAP, missing sensors, robustness, and uncertainty].

## 5. Research Objectives

1. Prevent feature-selection and scaling leakage.
2. Compare linear, tree, and boosting baselines.
3. Quantify rolling-feature ablation effects.
4. Measure controlled sensor corruption.
5. Assess SHAP ranking stability across seeds.

## 6. Proposed Methodology

Engine IDs are split 80/20 with seed 42. Feature selection and scaling are
fitted on training IDs only. The primary model uses 5- and 10-cycle rolling
features.

## 7. Dataset Description

| Subset | Train engines | Test engines | Records (train/test) |
|---|---:|---:|---:|
| FD001 | 100 | 100 | 20,631 / 13,096 |
| FD002 | 260 | 259 | 53,759 / 33,991 |
| FD003 | 100 | 100 | 24,720 / 16,596 |
| FD004 | 249 | 248 | 61,249 / 41,214 |

## 8. Data Preprocessing

Training RUL is:

\[
RUL_i(c)=\min(125, C_i^{failure}-c_i).
\]

Test labels are retained in raw form and also clipped to 125.

## 9. Feature Engineering

Features include univariate current sensor values and engine-local rolling
means and standard deviations over 5 and 10 cycles.

## 10. Machine Learning Models

XGBoost is the primary model. Linear Regression and Random Forest baselines
were executed. LSTM is pending.

## 11. Explainable AI Methodology

SHAP TreeExplainer is used for model attributions. Feature attributions are
aggregated back to physical sensors for sensor-level ranking. SHAP contributions
do not establish physical causation.

## 12. Experimental Setup

The test protocol uses the last observed test cycle for each engine. The
validation protocol uses held-out engines and all of their cycles.

## 13. Evaluation Metrics

MAE and RMSE are defined conventionally; R² measures explained variance. NASA
asymmetric score is:

\[
S=\sum_i
\begin{cases}
\exp(-(d_i)/13)-1,&d_i<0,\\
\exp(d_i/10)-1,&d_i\ge0,
\end{cases}
\qquad d_i=\hat y_i-y_i.
\]

## 14. Results and Discussion

### Primary XGBoost, raw test RUL

| Subset | MAE | RMSE | R2 | NASA score |
|---|---:|---:|---:|---:|
| FD001 | 14.7241 | 20.1067 | 0.7659 | 1102.2573 |
| FD002 | 20.7099 | 28.9916 | 0.7094 | 11064.2013 |
| FD003 | 15.4657 | 20.5105 | 0.7545 | 1603.5149 |
| FD004 | 22.9406 | 30.6105 | 0.6848 | 8573.0279 |

Performance differs across subsets. FD004 is the most operationally complex,
with six conditions and two fault modes; FD001 is simpler and achieves the
highest R² in this implementation.

## 15. Ablation Study

Four configurations were executed for all subsets:
current only, current plus 5-cycle, current plus 10-cycle, and current plus
5-/10-cycle features.

[EXPERIMENT PENDING: insert a concise best-configuration summary if a table
with all values is not embedded here.] Actual output is available in
`results/ablation/ablation.csv`.

## 16. Sensor Robustness Analysis

Gaussian noise, dropout, individual physical-sensor failure, and measurement
bias were executed. Results are in `results/robustness/robustness.csv`.
The corrected results do not alter operating settings.

## 17. Explanation Stability Analysis

SHAP global importance and sensor aggregation were computed for seeds 42, 43,
and 44. Spearman rank correlations are available in
`results/explainability/explainability.json`.

[EXPERIMENT PENDING: clean-versus-corrupted local explanation ranking
comparison].

## 18. Limitations

C-MAPSS is simulated. SHAP is model-attribution, not causation. Sensor
corruption is synthetic. Capped and raw test RUL answer different prediction
definitions. Seed 42 repeated-seed confidence intervals remain limited.

## 19. Threats to Validity

Historical model-selection decisions, simulation mismatch, correlated sensors,
and test-label censoring may affect generalization.

## 20. Conclusion

This implementation provides an engine-safe, reproducible baseline and honest
reporting of raw and capped test targets. It does not establish aviation
readiness.

## 21. Future Work

- Cutoff-sampled validation.
- LSTM and uncertainty estimation.
- Repeated-seed confidence intervals.
- Real sensor reliability distributions.
- Clean-versus-corrupted SHAP stability.

## 22. References

See `references.bib`.
