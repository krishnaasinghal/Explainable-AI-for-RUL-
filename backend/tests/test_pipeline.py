import unittest

import numpy as np
import pandas as pd

from app.ml.evaluate import nasa_score
from app.ml.features import add_rolling_features
from app.ml.preprocess import compute_rul, load_dataset, split_engines


class PipelineTests(unittest.TestCase):
    def test_engine_split_has_no_overlap(self):
        df = load_dataset("FD001", "train")
        train_df, val_df = split_engines(df)
        train_ids = set(train_df["unit_id"])
        val_ids = set(val_df["unit_id"])
        self.assertFalse(train_ids.intersection(val_ids))
        self.assertEqual(len(train_ids) + len(val_ids), df["unit_id"].nunique())

    def test_rolling_features_do_not_cross_engines(self):
        df = pd.DataFrame({
            "unit_id": [1, 1, 1, 2, 2],
            "cycle": [1, 2, 3, 1, 2],
            "sensor_2": [1.0, 3.0, 5.0, 10.0, 20.0],
        })
        result, feature_names = add_rolling_features(
            df, ["sensor_2"], [5]
        )
        mean_name = "sensor_2_rmean_5"
        self.assertIn(mean_name, feature_names)
        self.assertEqual(result.loc[result["unit_id"] == 2, mean_name].iloc[0], 10.0)

    def test_rul_is_capped_at_125(self):
        df = pd.DataFrame({
            "unit_id": [1, 1, 1],
            "cycle": [1, 2, 200],
        })
        result = compute_rul(df)
        self.assertEqual(result["rul"].max(), 125)

    def test_nasa_score_late_prediction_penalty_is_asymmetric(self):
        score_late = nasa_score(np.array([100.0]), np.array([110.0]))
        score_early = nasa_score(np.array([100.0]), np.array([90.0]))
        self.assertGreater(score_late, score_early)


if __name__ == "__main__":
    unittest.main()
