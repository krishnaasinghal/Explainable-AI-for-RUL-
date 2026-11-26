# Research Gap Analysis

## Already established in this repository

- Engine-level train/validation partitioning.
- Separate raw and capped test-target evaluation.
- NASA asymmetric scoring.
- Linear, Random Forest, and XGBoost comparison.
- Rolling-window temporal feature ablation.
- Controlled sensor-corruption experiments.
- SHAP global importance and cross-seed rank stability.

## Literature-review status

The literature review is provisional. A defensible novelty claim should not rely
on XGBoost or SHAP alone, as both are established methods in the C-MAPSS
literature. The present evidence base is stronger for a focused robustness and
explanation-stability study.

## Verified source comparison

| Paper title | Authors | Year | Dataset | Model | Explainability | Robustness | Metrics | Limitations | Relationship |
|---|---|---:|---|---|---|---|---|---|---|
| Damage Propagation Modeling for Aircraft Engine Run-to-Failure Simulation | A. Saxena, K. Goebel, D. Simon, N. Eklund | 2008 | C-MAPSS | Data-generation/simulation | Not applicable | Dataset contains sensor noise | Trajectories | Simulated benchmark | Establishes dataset and source trajectories |

## Potential research direction

The defensible contribution is to jointly evaluate prediction accuracy,
sensor corruption degradation, and explanation stability under a common
engine-level protocol. Whether this constitutes novelty depends on a completed
literature search and a stronger uncertainty or robustness baseline.

This document does not claim that the gap is novel until the literature
comparison table and peer-reviewed references are completed.
