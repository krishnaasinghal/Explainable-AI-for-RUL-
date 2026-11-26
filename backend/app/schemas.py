"""
Pydantic schemas for API responses.
"""
from pydantic import BaseModel
from typing import Optional


class HealthResponse(BaseModel):
    status: str


class DatasetListResponse(BaseModel):
    datasets: list[str]


class DatasetInfoResponse(BaseModel):
    dataset_id: str
    n_engines: int
    n_records: int
    n_sensors: int
    cycle_stats: dict


class EngineListResponse(BaseModel):
    dataset: str
    engines: list[int]
    count: int


class EngineOverviewResponse(BaseModel):
    dataset: str
    engineId: int
    currentCycle: int
    totalCycles: int
    predictedRUL: float
    healthStatus: str
    healthLabel: str
    latestSensors: dict


class RULPredictionResponse(BaseModel):
    dataset: str
    engineId: int
    currentCycle: int
    predictedRUL: float
    healthStatus: str
    healthLabel: str


class RULHistoryResponse(BaseModel):
    dataset: str
    engineId: int
    predictions: list[dict]


class SensorDataResponse(BaseModel):
    dataset: str
    engineId: int
    sensors: dict


class SensorDetailResponse(BaseModel):
    dataset: str
    engineId: int
    sensorId: str
    data: list[dict]
    stats: dict


class SHAPFeature(BaseModel):
    name: str
    value: float
    shapValue: float
    absShapValue: float
    direction: str


class SHAPExplanationResponse(BaseModel):
    dataset: str
    engineId: int
    predictedRUL: float
    baseValue: float
    features: list[dict]
    positiveContributors: list[dict]
    negativeContributors: list[dict]
    explanationText: str


class ModelMetricsResponse(BaseModel):
    datasets: dict


class EvalDataResponse(BaseModel):
    dataset_id: str
    actual: list[float]
    predicted: list[float]
    errors: list[float]
    engine_ids: list[int]


class DatasetDataResponse(BaseModel):
    data: list[dict]
    total: int
    page: int
    page_size: int
