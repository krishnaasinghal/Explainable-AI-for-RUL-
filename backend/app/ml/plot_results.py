"""
Generate figures from the structured experiment CSV outputs.
"""
import pandas as pd
import matplotlib.pyplot as plt
from pathlib import Path


ROOT = Path(__file__).resolve().parents[3]
RESULTS = ROOT / "results"


def comparison_chart():
    df = pd.read_csv(RESULTS / "model_comparison" / "model_comparison.csv")
    pivot = df.pivot(index="dataset", columns="model", values="test_mae")
    ax = pivot.plot(kind="bar", figsize=(9, 5))
    ax.set_ylabel("Test MAE (raw supplied RUL)")
    ax.set_xlabel("C-MAPSS subset")
    ax.grid(axis="y", alpha=0.25)
    fig = ax.figure
    fig.tight_layout()
    fig.savefig(RESULTS / "model_comparison" / "model_mae_comparison.png", dpi=180)
    plt.close(fig)


def ablation_chart():
    df = pd.read_csv(RESULTS / "ablation" / "ablation.csv")
    pivot = df.pivot(index="dataset", columns="feature_config", values="test_mae")
    ax = pivot.plot(kind="bar", figsize=(10, 5))
    ax.set_ylabel("Test MAE (raw supplied RUL)")
    ax.set_xlabel("C-MAPSS subset")
    ax.grid(axis="y", alpha=0.25)
    fig = ax.figure
    fig.tight_layout()
    fig.savefig(RESULTS / "ablation" / "ablation_mae_comparison.png", dpi=180)
    plt.close(fig)


def robustness_chart():
    df = pd.read_csv(RESULTS / "robustness" / "robustness.csv")
    df = df[df["corruption_type"].isin(["gaussian", "dropout"])]
    clean = df[(df["corruption_type"] == "gaussian") & (df["level"] == "clean")]
    clean = clean[["dataset", "test_mae"]].rename(columns={"test_mae": "clean_mae"})
    noise = df[df["corruption_type"] == "gaussian"].copy()
    noise = noise.merge(clean, on="dataset")
    noise["mae_degradation"] = noise["test_mae"] - noise["clean_mae"]

    ax = plt.figure(figsize=(10, 5)).gca()
    for dataset in sorted(noise["dataset"].unique()):
        subset = noise[noise["dataset"] == dataset]
        subset = subset.sort_values("level", key=lambda s: s.map(
            {"clean": 0, "low": 1, "medium": 2, "high": 3}
        ))
        ax.plot(subset["level"], subset["mae_degradation"], marker="o", label=dataset)
    ax.axhline(0, color="gray", linewidth=1)
    ax.set_ylabel("MAE degradation from clean")
    ax.set_xlabel("Gaussian noise severity")
    ax.grid(alpha=0.25)
    ax.legend()
    fig = ax.figure
    fig.tight_layout()
    fig.savefig(RESULTS / "robustness" / "robustness_mae_degradation.png", dpi=180)
    plt.close(fig)


if __name__ == "__main__":
    comparison_chart()
    ablation_chart()
    robustness_chart()
