# Experimental Methodology

## Data split

For every subset, engine IDs are split deterministically: 80% training and 20%
validation using seed 42. Every cycle from an engine remains in one partition.
Constant feature selection and scaling are fitted on training-engine IDs only.

## Primary evaluation

Validation metrics are computed over all observations belonging to held-out
engines. Test metrics are computed at the final observed cycle for each test
engine. Raw supplied RUL and capped-at-125 RUL are reported independently.

## Metrics

MAE, RMSE, R2, and the conventional asymmetric NASA score are computed. NASA
late predictions receive the steeper penalty.

## Model comparison

Executed seed-42 comparisons cover Linear Regression, Random Forest, and
XGBoost on FD001-FD004. LSTM is pending because it was not added to the
implemented pipeline. Results are in `results/model_comparison/`.

## Ablation

XGBoost ablations cover current values, 5-cycle rolling features, 10-cycle
rolling features, and both rolling windows across all four subsets.
Results are in `results/ablation/`.

## Robustness

The implemented robustness suite covers clean data, Gaussian noise, random
sensor dropout, individual physical-sensor failure, and measurement bias.
Operating settings are not modified in sensor-corruption experiments.
Rolling features are generated after corruption. Dropout uses engine-local
forward fill and zero fill for leading missing values.

Results are in `results/robustness/`.

## Explainability

SHAP TreeExplainer mean absolute values provide global and sensor-aggregated
importance. Seed rankings from 42, 43, and 44 are compared using Spearman rank
correlation. Clean-versus-corrupted explanation ranking remains pending.
