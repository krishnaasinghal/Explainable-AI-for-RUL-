"""
FastAPI application entry point.

Aircraft Engine RUL Prediction API.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import API_PREFIX, CORS_ORIGINS
from app.routes import datasets, engines, predictions, sensors, explainability, model


app = FastAPI(
    title="AirGuard AI — Aircraft Engine RUL Prediction",
    description=(
        "Explainable AI for predicting Remaining Useful Life (RUL) "
        "of aircraft engines using the NASA C-MAPSS dataset."
    ),
    version="1.0.0",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers with /api prefix
app.include_router(model.router, prefix=API_PREFIX)
app.include_router(datasets.router, prefix=API_PREFIX)
app.include_router(engines.router, prefix=API_PREFIX)
app.include_router(predictions.router, prefix=API_PREFIX)
app.include_router(sensors.router, prefix=API_PREFIX)
app.include_router(explainability.router, prefix=API_PREFIX)


@app.get("/")
def root():
    return {
        "application": "AirGuard AI",
        "description": "Aircraft Engine RUL Prediction API",
        "docs": "/docs",
    }
