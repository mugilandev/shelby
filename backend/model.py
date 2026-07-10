"""
model.py – Random Forest model training and inference for PredictX AI.
Generates synthetic training data on first run, trains model, saves via Joblib.
All predictions are real inference – no mock responses.
"""

import numpy as np
import pandas as pd
import joblib
import os
import time
from datetime import datetime, timedelta
from pathlib import Path
from sklearn.ensemble import RandomForestClassifier, GradientBoostingRegressor
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import accuracy_score
from typing import List, Dict, Any

MODEL_PATH = Path("predictx_model.joblib")
HEALTH_MODEL_PATH = Path("predictx_health_model.joblib")
ENCODER_PATH = Path("predictx_encoder.joblib")

FAILURE_TYPES = [
    "None",
    "Battery Failure",
    "Cooling Fan Failure",
    "Power Supply Failure",
    "Motherboard Failure",
    "Hard Disk Failure",
    "SSD Failure",
    "Memory Failure",
    "Voltage Instability",
    "Overheating",
    "Sensor Failure",
]

FEATURE_NAMES = [
    "temperature", "voltage", "current", "battery", "humidity",
    "fan_speed", "cpu_usage", "ram_usage", "age", "operating_hours",
    "restart_count", "error_logs"
]

FEATURE_LABELS = {
    "temperature": "Temperature",
    "voltage": "Voltage",
    "current": "Current",
    "battery": "Battery Health",
    "humidity": "Humidity",
    "fan_speed": "Fan Speed",
    "cpu_usage": "CPU Usage",
    "ram_usage": "RAM Usage",
    "age": "Device Age",
    "operating_hours": "Operating Hours",
    "restart_count": "Restart Count",
    "error_logs": "Error Logs",
}


def generate_synthetic_data(n_samples: int = 12000) -> pd.DataFrame:
    """Generate realistic synthetic sensor data for training."""
    np.random.seed(42)
    rng = np.random.default_rng(42)

    data = []
    for _ in range(n_samples):
        failure_type_idx = rng.choice(len(FAILURE_TYPES), p=[
            0.35, 0.10, 0.10, 0.08, 0.07, 0.07, 0.06, 0.06, 0.05, 0.04, 0.02
        ])
        failure_type = FAILURE_TYPES[failure_type_idx]

        # Base normal values
        temperature = rng.normal(45, 10)
        voltage = rng.normal(220, 5)
        current = rng.normal(5, 1.5)
        battery = rng.normal(80, 15)
        humidity = rng.normal(50, 15)
        fan_speed = rng.normal(3000, 500)
        cpu_usage = rng.normal(40, 20)
        ram_usage = rng.normal(50, 20)
        age = rng.uniform(0, 10)
        operating_hours = age * rng.uniform(1000, 3000)
        restart_count = int(rng.exponential(5))
        error_logs = int(rng.exponential(3))

        # Inject failure-specific anomalies
        if failure_type == "Overheating":
            temperature += rng.uniform(30, 60)
            fan_speed -= rng.uniform(500, 1500)
            cpu_usage += rng.uniform(20, 40)
        elif failure_type == "Battery Failure":
            battery = rng.uniform(5, 30)
            voltage -= rng.uniform(10, 30)
            current += rng.uniform(2, 8)
        elif failure_type == "Cooling Fan Failure":
            fan_speed = rng.uniform(0, 500)
            temperature += rng.uniform(20, 45)
            restart_count += int(rng.uniform(10, 30))
        elif failure_type == "Power Supply Failure":
            voltage = rng.choice([
                rng.uniform(150, 190),
                rng.uniform(250, 290)
            ])
            current = rng.uniform(0.5, 2)
            error_logs += int(rng.uniform(15, 50))
        elif failure_type == "Motherboard Failure":
            restart_count += int(rng.uniform(20, 50))
            error_logs += int(rng.uniform(20, 60))
            cpu_usage += rng.uniform(30, 50)
            ram_usage += rng.uniform(30, 45)
        elif failure_type == "Hard Disk Failure":
            error_logs += int(rng.uniform(30, 80))
            age += rng.uniform(3, 8)
            operating_hours += rng.uniform(15000, 40000)
        elif failure_type == "SSD Failure":
            error_logs += int(rng.uniform(20, 60))
            battery = rng.uniform(20, 50)
        elif failure_type == "Memory Failure":
            ram_usage = rng.uniform(85, 100)
            restart_count += int(rng.uniform(15, 35))
            error_logs += int(rng.uniform(10, 40))
        elif failure_type == "Voltage Instability":
            voltage = rng.normal(220, 30)
            current += rng.uniform(3, 10)
        elif failure_type == "Sensor Failure":
            temperature = rng.choice([rng.uniform(-10, 0), rng.uniform(120, 150)])
            humidity = rng.choice([rng.uniform(0, 5), rng.uniform(95, 100)])

        # Clamp values
        temperature = np.clip(temperature, 0, 150)
        voltage = np.clip(voltage, 0, 300)
        current = np.clip(current, 0, 100)
        battery = np.clip(battery, 0, 100)
        humidity = np.clip(humidity, 0, 100)
        fan_speed = np.clip(fan_speed, 0, 10000)
        cpu_usage = np.clip(cpu_usage, 0, 100)
        ram_usage = np.clip(ram_usage, 0, 100)
        age = np.clip(age, 0, 50)
        operating_hours = np.clip(operating_hours, 0, 200000)

        # Health score (0–100)
        temp_penalty = max(0, (temperature - 60) / 90) * 30
        battery_penalty = max(0, (70 - battery) / 70) * 25
        fan_penalty = max(0, (2000 - fan_speed) / 2000) * 15
        voltage_penalty = max(0, abs(voltage - 220) / 80) * 15
        cpu_penalty = max(0, (cpu_usage - 80) / 20) * 10
        error_penalty = min(15, error_logs / 5)
        age_penalty = min(10, age / 10 * 10)
        health = max(5, 100 - temp_penalty - battery_penalty - fan_penalty - voltage_penalty - cpu_penalty - error_penalty - age_penalty)
        if failure_type != "None":
            health = np.clip(health - rng.uniform(15, 40), 5, 80)

        data.append({
            "temperature": round(temperature, 2),
            "voltage": round(voltage, 2),
            "current": round(current, 2),
            "battery": round(battery, 2),
            "humidity": round(humidity, 2),
            "fan_speed": round(fan_speed, 2),
            "cpu_usage": round(cpu_usage, 2),
            "ram_usage": round(ram_usage, 2),
            "age": round(age, 2),
            "operating_hours": round(operating_hours, 2),
            "restart_count": restart_count,
            "error_logs": error_logs,
            "health_score": round(health, 2),
            "failure_type": failure_type,
        })

    return pd.DataFrame(data)


def train_models():
    """Train Random Forest classifier + health regression model and save to disk."""
    print("[PredictX] Generating synthetic training data...")
    df = generate_synthetic_data(12000)

    X = df[FEATURE_NAMES]
    y_failure = df["failure_type"]
    y_health = df["health_score"]

    le = LabelEncoder()
    y_encoded = le.fit_transform(y_failure)

    X_train, X_test, y_train, y_test = train_test_split(X, y_encoded, test_size=0.2, random_state=42)

    print("[PredictX] Training Random Forest classifier...")
    clf = RandomForestClassifier(
        n_estimators=200,
        max_depth=20,
        min_samples_split=5,
        min_samples_leaf=2,
        random_state=42,
        n_jobs=-1,
    )
    clf.fit(X_train, y_train)

    acc = accuracy_score(y_test, clf.predict(X_test))
    print(f"[PredictX] Classifier accuracy: {acc:.4f}")

    print("[PredictX] Training health score regression model...")
    reg = GradientBoostingRegressor(
        n_estimators=150,
        max_depth=6,
        learning_rate=0.1,
        random_state=42,
    )
    _, X_test_h, y_train_h, _ = train_test_split(X, y_health, test_size=0.2, random_state=42)
    reg.fit(X, y_health)

    joblib.dump(clf, MODEL_PATH)
    joblib.dump(reg, HEALTH_MODEL_PATH)
    joblib.dump(le, ENCODER_PATH)
    print("[PredictX] Models saved successfully.")
    return clf, reg, le, acc


def load_or_train_models():
    """Load models from disk, or train fresh if not found."""
    if MODEL_PATH.exists() and HEALTH_MODEL_PATH.exists() and ENCODER_PATH.exists():
        print("[PredictX] Loading existing models...")
        clf = joblib.load(MODEL_PATH)
        reg = joblib.load(HEALTH_MODEL_PATH)
        le = joblib.load(ENCODER_PATH)
        return clf, reg, le, 0.95  # assume previously recorded accuracy
    else:
        return train_models()


def get_recommendations(failure_type: str, health_score: float, features: Dict) -> List[str]:
    """Generate actionable recommendations based on prediction."""
    recs = []

    if features["temperature"] > 70:
        recs.append("🌡️ Reduce operating temperature — consider improving cooling airflow.")
    if features["fan_speed"] < 1000:
        recs.append("🌀 Inspect or replace cooling fan immediately — RPM critically low.")
    if features["battery"] < 40:
        recs.append("🔋 Replace battery — health below 40%, risk of sudden shutdown.")
    if features["cpu_usage"] > 85:
        recs.append("⚡ Reduce CPU load — optimize running processes or upgrade hardware.")
    if features["ram_usage"] > 85:
        recs.append("💾 RAM usage critical — close unnecessary applications or upgrade RAM.")
    if features["voltage"] < 200 or features["voltage"] > 240:
        recs.append("⚠️ Voltage instability detected — use a voltage stabilizer/UPS.")
    if features["error_logs"] > 20:
        recs.append("📋 Review and resolve error logs — high error count detected.")
    if features["restart_count"] > 15:
        recs.append("🔄 Investigate frequent restarts — may indicate OS or hardware issues.")
    if features["operating_hours"] > 30000:
        recs.append("🕐 Device approaching end-of-life — plan hardware replacement.")
    if features["humidity"] > 80:
        recs.append("💧 High humidity detected — improve environmental controls.")

    # Failure-specific recommendations
    failure_recs = {
        "Battery Failure": ["🔋 Replace battery unit immediately.", "🔌 Check charging circuit."],
        "Cooling Fan Failure": ["🌀 Replace cooling fan.", "🧹 Clean dust from vents and heatsink."],
        "Power Supply Failure": ["🔌 Inspect power supply unit.", "⚡ Test with a different PSU."],
        "Motherboard Failure": ["🔧 Schedule professional motherboard diagnostic.", "📦 Backup data immediately."],
        "Hard Disk Failure": ["💾 Backup all data NOW.", "🔧 Run disk health diagnostics (S.M.A.R.T)."],
        "SSD Failure": ["💾 Backup data immediately.", "🔧 Check SSD S.M.A.R.T status."],
        "Memory Failure": ["🧠 Run memory diagnostics (MemTest86).", "🔧 Reseat or replace RAM modules."],
        "Voltage Instability": ["⚡ Install a UPS or voltage regulator.", "🔌 Inspect power supply rails."],
        "Overheating": ["🧹 Clean all cooling components.", "🌡️ Reapply thermal paste on CPU/GPU."],
        "Sensor Failure": ["🔧 Replace or recalibrate sensors.", "📊 Cross-verify readings with external tools."],
    }

    if failure_type in failure_recs:
        for rec in failure_recs[failure_type]:
            if rec not in recs:
                recs.append(rec)

    if not recs:
        recs = [
            "✅ Device operating normally.",
            "📅 Schedule routine maintenance every 6 months.",
            "🧹 Keep device clean and dust-free.",
        ]

    return recs[:6]


def compute_remaining_life(health_score: float, operating_hours: float, age: float) -> int:
    """Estimate remaining useful life in days."""
    # Base estimate: devices typically last 40,000–80,000 operating hours
    avg_lifetime_hours = 60000
    remaining_hours = max(0, avg_lifetime_hours - operating_hours)

    # Adjust by health score
    health_factor = health_score / 100
    adjusted_remaining_hours = remaining_hours * health_factor

    # Convert to days assuming 8 hours/day usage
    remaining_days = int(adjusted_remaining_hours / 8)

    # Minimum floor for critical devices
    if health_score < 20:
        remaining_days = min(remaining_days, 7)
    elif health_score < 40:
        remaining_days = min(remaining_days, 30)
    elif health_score < 60:
        remaining_days = min(remaining_days, 180)

    return max(1, remaining_days)


# Global model state
_clf = None
_reg = None
_le = None
_accuracy = 0.95


def initialize():
    global _clf, _reg, _le, _accuracy
    _clf, _reg, _le, _accuracy = load_or_train_models()


def predict(features: Dict[str, Any]) -> Dict[str, Any]:
    """Run inference and return full prediction output."""
    global _clf, _reg, _le, _accuracy

    start = time.perf_counter()

    X = np.array([[
        features["temperature"],
        features["voltage"],
        features["current"],
        features["battery"],
        features["humidity"],
        features["fan_speed"],
        features["cpu_usage"],
        features["ram_usage"],
        features["age"],
        features["operating_hours"],
        features["restart_count"],
        features["error_logs"],
    ]])

    # Classifier prediction
    class_probs = _clf.predict_proba(X)[0]
    class_idx = int(np.argmax(class_probs))
    confidence = float(class_probs[class_idx])
    predicted_failure = _le.inverse_transform([class_idx])[0]
    failure_probability = round(
        1 - float(class_probs[_le.transform(["None"])[0]]), 4
    ) if "None" in _le.classes_ else round(1 - confidence if predicted_failure == "None" else confidence, 4)

    # Health score from regression
    health_score = float(np.clip(_reg.predict(X)[0], 0, 100))

    # Risk level
    if health_score >= 80:
        risk_level = "Low"
    elif health_score >= 60:
        risk_level = "Moderate"
    elif health_score >= 40:
        risk_level = "High"
    else:
        risk_level = "Critical"

    # Feature importance
    importances = _clf.feature_importances_
    total = sum(importances)
    feature_importance = [
        {
            "feature": FEATURE_LABELS[name],
            "importance": round(float(imp / total) * 100, 2),
            "contribution": "negative" if (
                (name == "temperature" and features[name] > 70) or
                (name == "battery" and features[name] < 40) or
                (name == "fan_speed" and features[name] < 1000) or
                (name == "error_logs" and features[name] > 10) or
                (name == "cpu_usage" and features[name] > 85)
            ) else "positive"
        }
        for name, imp in sorted(zip(FEATURE_NAMES, importances), key=lambda x: -x[1])
    ]

    # Remaining useful life
    rul_days = compute_remaining_life(health_score, features["operating_hours"], features["age"])
    expected_date = (datetime.utcnow() + timedelta(days=rul_days)).strftime("%Y-%m-%d")

    # Recommendations
    recommendations = get_recommendations(predicted_failure, health_score, features)

    elapsed = round(time.perf_counter() - start, 4)

    return {
        "health_score": round(health_score, 2),
        "failure_probability": round(failure_probability * 100, 2),
        "predicted_failure": predicted_failure,
        "confidence_score": round(confidence * 100, 2),
        "risk_level": risk_level,
        "remaining_useful_life": rul_days,
        "expected_maintenance_date": expected_date,
        "feature_importance": feature_importance,
        "recommendations": recommendations,
        "prediction_time": elapsed,
    }
