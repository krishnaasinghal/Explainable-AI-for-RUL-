# Model Methodology

## Primary model

The primary model is XGBoost with 200 estimators, depth 6, learning rate 0.1,
subsample 0.8, column subsample 0.8, `alpha=0.1`, `lambda=1.0`, and seed 42.

## Preprocessing

1. Load raw training data.
2. Split engine IDs 80/20 using seed 42.
3. Identify low-variance columns on training engines only.
4. Fit `MinMaxScaler` on training-engine rows only.
5. Transform training and validation partitions.
6. Generate rolling features independently for every engine.

No validation or test row participates in fitting preprocessing objects.

## Feature configurations

The implemented rolling windows are 5 and 10 cycles. The feature ablation
configurations are current only, current plus 5, current plus 10, and current
plus 5 and 10.

## Evaluation

Validation uses engine-level held-out engines. Test metrics use the last
observed test cycle for every test engine. Raw supplied test RUL and
capped-at-125 test RUL are reported separately.

The NASA score is:

\[
d_i=\hat y_i-y_i,\qquad
S=\sum_i
\begin{cases}
\exp(-d_i/13)-1 & d_i<0\\
\exp(d_i/10)-1 & d_i\ge0
\end{cases}
\]
