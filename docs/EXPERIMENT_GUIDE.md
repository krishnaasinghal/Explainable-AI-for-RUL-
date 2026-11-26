# Experiment Guide

## Backend setup

```bash
cd backend
.venv/bin/python -m pip install -r requirements.txt
```

## Retrain primary models

```bash
cd backend
.venv/bin/python -m app.ml.train
```

## Run experiments

```bash
cd backend
.venv/bin/python -m app.ml.experiments --experiment all
```

Focused subsets or an individual experiment can be used:

```bash
.venv/bin/python -m app.ml.experiments --experiment comparison --datasets FD001
.venv/bin/python -m app.ml.experiments --experiment ablation --datasets FD001 FD002
.venv/bin/python -m app.ml.experiments --experiment robustness --datasets FD001
```

## Outputs

- `results/model_comparison/model_comparison.{json,csv}`
- `results/ablation/ablation.{json,csv}`
- `results/robustness/robustness.{json,csv}`
- `experiment_metadata.json` beside each result set

## Tests

```bash
cd backend
.venv/bin/python -m unittest discover -s tests -v
```
