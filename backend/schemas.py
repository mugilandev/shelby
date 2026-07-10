from pydantic import BaseModel, Field
from typing import Optional, List


class PredictionInput(BaseModel):
    temperature: float = Field(..., ge=0, le=150, description="Temperature in Celsius")
    voltage: float = Field(..., ge=0, le=300, description="Voltage in Volts")
    current: float = Field(..., ge=0, le=100, description="Current in Amps")
    battery: float = Field(..., ge=0, le=100, description="Battery health percentage")
    humidity: float = Field(..., ge=0, le=100, description="Humidity percentage")
    fan_speed: float = Field(..., ge=0, le=10000, description="Fan speed in RPM")
    cpu_usage: float = Field(..., ge=0, le=100, description="CPU usage percentage")
    ram_usage: float = Field(..., ge=0, le=100, description="RAM usage percentage")
    age: float = Field(..., ge=0, le=50, description="Device age in years")
    operating_hours: float = Field(..., ge=0, le=200000, description="Total operating hours")
    restart_count: int = Field(..., ge=0, description="Number of restarts")
    error_logs: int = Field(..., ge=0, description="Number of error log entries")


class FeatureImportance(BaseModel):
    feature: str
    importance: float
    contribution: str


class PredictionOutput(BaseModel):
    health_score: float
    failure_probability: float
    predicted_failure: str
    confidence_score: float
    risk_level: str
    remaining_useful_life: int
    expected_maintenance_date: str
    feature_importance: List[FeatureImportance]
    recommendations: List[str]
    prediction_time: float


class AnalyticsData(BaseModel):
    total_predictions: int
    avg_health_score: float
    avg_failure_probability: float
    failure_distribution: dict
    risk_distribution: dict
    monthly_predictions: List[dict]
    avg_temperature: float
    avg_voltage: float
    prediction_accuracy: float

class TroubleshootInput(BaseModel):
    product_name: str
    product_id: str
    problem: str

class TroubleshootOutput(BaseModel):
    manual_excerpt: str
    solutions: List[str]
    suggestions: List[str]
    is_critical: bool
    expert_advice: Optional[str] = None
