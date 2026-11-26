"""
Application configuration.
Paths, constants, and environment settings for the backend.
"""
import os
from pathlib import Path

# Base directories
BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
MODELS_DIR = BASE_DIR / "models"

# Dataset configuration
DATASET_IDS = ["FD001", "FD002", "FD003", "FD004"]

# Column definitions for C-MAPSS dataset
# Each row: unit_id, cycle, op_setting_1, op_setting_2, op_setting_3, sensor_1..sensor_21
COLUMN_NAMES = (
    ["unit_id", "cycle"]
    + [f"op_setting_{i}" for i in range(1, 4)]
    + [f"sensor_{i}" for i in range(1, 22)]
)

# Sensors that are typically constant or near-constant in C-MAPSS FD001
# These will be identified dynamically during preprocessing
SENSOR_COLUMNS = [f"sensor_{i}" for i in range(1, 22)]
OP_SETTING_COLUMNS = [f"op_setting_{i}" for i in range(1, 4)]

# RUL cap — standard practice for C-MAPSS
# Early in life, actual RUL can be very large; capping prevents model
# from learning meaningless distinctions between e.g. RUL=200 vs RUL=250
RUL_CAP = 125

# Rolling window sizes for feature engineering
WINDOW_SIZES = [5, 10, 20]

# Train/validation split ratio (engine-level)
VALIDATION_SPLIT = 0.2

# Model parameters
RANDOM_STATE = 42

# API settings
API_PREFIX = "/api"
CORS_ORIGINS = [
    "http://localhost:5173",
    "http://localhost:3000",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:3000",
]
