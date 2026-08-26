from __future__ import annotations

import os
import sys
from collections import defaultdict, deque
from pathlib import Path
from typing import Deque, Dict, Optional

import joblib
import numpy as np
import pandas as pd
from fastapi import FastAPI, Query
from pydantic import BaseModel, Field

try:
    from .feature_engineering import SENSOR_COLUMNS, build_feature_frame, compute_bmi
    from . import model_utils as model_utils_module
    from .sensor_validator import SensorValidator
    from .debug_tools import (
        EXPECTED_SENSOR_ORDER,
        array_to_named_dict,
        build_distribution_report,
        dataframe_row_to_dict,
        load_recent_live_payloads,
        validate_feature_order,
        validate_label_mapping,
    )
except ImportError:
    from feature_engineering import SENSOR_COLUMNS, build_feature_frame, compute_bmi
    import model_utils as model_utils_module
    from sensor_validator import SensorValidator
    from debug_tools import (
        EXPECTED_SENSOR_ORDER,
        array_to_named_dict,
        build_distribution_report,
        dataframe_row_to_dict,
        load_recent_live_payloads,
        validate_feature_order,
        validate_label_mapping,
    )


MODEL_DIR = Path(__file__).resolve().parents[1] / "models"
MODEL_PATH = MODEL_DIR / "ensemble_subspace_knn.joblib"
PREPROCESSING_PATH = MODEL_DIR / "preprocessing_bundle.joblib"
MODEL_STATS_PATH = MODEL_DIR / "model_stats.joblib"
TRAINING_DATASET_PATH = Path(__file__).resolve().parents[1] / "dataset" / "posture_dataset_4_refined.csv"
PAYLOAD_LOG_PATH = Path(__file__).resolve().parents[1] / "esp32-payloads.log"

sys.modules.setdefault("model_utils", model_utils_module)

LABEL_ALIASES = {
    "Correct Posture": "Ideal",
    "Forward": "Forward Lean",
    "Backward": "Backward Lean",
    "Left": "Left Lean",
    "Right": "Right Lean",
}

app = FastAPI(title="PostureAware Production ML Service")

model = None
preprocessing_bundle: Dict[str, object] | None = None
model_stats: Dict[str, object] | None = None
sensor_validator = SensorValidator()


class PredictionStabilizer:
    def __init__(self, window_size: int = 5, vote_threshold: float = 0.55) -> None:
        self.window_size = window_size
        self.vote_threshold = vote_threshold
        self.history: Dict[str, Deque[Dict[str, float | str]]] = defaultdict(lambda: deque(maxlen=self.window_size))
        self.last_stable: Dict[str, str] = {}

    def smooth(self, device_id: str, predicted_posture: str, confidence: float, force_posture: bool = False) -> Dict[str, object]:
        bucket = self.history[device_id]
        if force_posture:
            bucket.clear()
            bucket.append({"posture": predicted_posture, "confidence": max(float(confidence), 1.0)})
            self.last_stable[device_id] = predicted_posture
            return {
                "stable_posture": predicted_posture,
                "stability_ratio": 1.0,
                "history_size": len(bucket),
                "stability_forced": True,
            }

        bucket.append({"posture": predicted_posture, "confidence": confidence})

        posture_scores: Dict[str, float] = {}
        for item in bucket:
            posture_scores[item["posture"]] = posture_scores.get(item["posture"], 0.0) + float(item["confidence"])

        total_score = sum(posture_scores.values()) or 1.0
        stable_posture, stable_score = max(posture_scores.items(), key=lambda pair: pair[1])
        stable_ratio = stable_score / total_score

        if stable_ratio < self.vote_threshold and device_id in self.last_stable:
            stable_posture = self.last_stable[device_id]
        else:
            self.last_stable[device_id] = stable_posture

        return {
            "stable_posture": stable_posture,
            "stability_ratio": round(stable_ratio, 4),
            "history_size": len(bucket),
            "stability_forced": False,
        }


prediction_stabilizer = PredictionStabilizer()
LATERAL_VIEW_MODE = os.getenv("POSTURE_LATERAL_VIEW", "mirrored").strip().lower()


class PredictionRequest(BaseModel):
    deviceId: str = Field(default="chair01")
    fsr1: Optional[float] = 0
    fsr2: Optional[float] = 0
    fsr3: Optional[float] = 0
    fsr4: Optional[float] = 0
    fsr5: Optional[float] = 0
    fsr6: Optional[float] = 0
    fsr7: Optional[float] = 0
    fsr8: Optional[float] = 0
    fsr9: Optional[float] = 0
    bmi: Optional[float] = None
    heightCm: Optional[float] = None
    weightKg: Optional[float] = None


@app.on_event("startup")
async def startup_event() -> None:
    global model, preprocessing_bundle, model_stats
    model = joblib.load(MODEL_PATH)
    preprocessing_bundle = joblib.load(PREPROCESSING_PATH)
    model_stats = joblib.load(MODEL_STATS_PATH) if MODEL_STATS_PATH.exists() else {}


def build_input_frame(request: PredictionRequest, processed_sensors: Dict[str, float]) -> pd.DataFrame:
    bmi_value = request.bmi
    if bmi_value is None:
        bmi_value = compute_bmi(
            request.heightCm,
            request.weightKg,
            default_bmi=float(preprocessing_bundle.get("bmi_default", 22.0)),
        )

    row = {"deviceId": request.deviceId, "bmi": bmi_value}
    row.update(processed_sensors)
    feature_frame = build_feature_frame(pd.DataFrame([row]))
    feature_columns = preprocessing_bundle["feature_columns"]
    return feature_frame[feature_columns]


def validate_runtime_configuration() -> Dict[str, object]:
    saved_sensor_order = preprocessing_bundle.get("expected_sensor_order") or preprocessing_bundle.get("sensor_columns") or []
    feature_order_report = validate_feature_order(saved_sensor_order)
    label_report = validate_label_mapping(model.classes_)
    return {
        "feature_order": feature_order_report,
        "label_mapping": label_report,
        "valid": feature_order_report["matches"],
    }


def normalize_label(label: str) -> str:
    return LABEL_ALIASES.get(label, label)


def sanitize_current_sensors(raw_sensors: Dict[str, float | None]) -> Dict[str, float]:
    current_snapshot: Dict[str, float] = {}
    for column in SENSOR_COLUMNS:
        value = raw_sensors.get(column)
        try:
            numeric_value = float(value) if value is not None else 0.0
        except (TypeError, ValueError):
            numeric_value = 0.0

        if np.isnan(numeric_value) or numeric_value < sensor_validator.min_value or numeric_value > sensor_validator.max_value:
            numeric_value = 0.0
        if numeric_value < sensor_validator.threshold:
            numeric_value = 0.0
        current_snapshot[column] = numeric_value
    return current_snapshot


def derive_rule_based_posture(feature_frame: pd.DataFrame) -> Dict[str, object]:
    row = feature_frame.iloc[0]
    total_pressure = float(row["total_pressure"])
    if total_pressure <= 0:
        return {
            "label": "Unknown",
            "dominant_axis": "none",
            "dominance": 0.0,
            "lateral_strength": 0.0,
            "sagittal_strength": 0.0,
            "axis_gap": 0.0,
            "left_right_delta": 0.0,
            "front_rear_delta": 0.0,
            "view_mode": LATERAL_VIEW_MODE,
        }

    left_right_delta = float(row["left_pressure"] - row["right_pressure"])
    front_rear_delta = float(row["front_pressure"] - row["rear_pressure"])
    lateral_strength = abs(left_right_delta) / total_pressure
    sagittal_strength = abs(front_rear_delta) / total_pressure
    dominant_axis = "lateral" if lateral_strength >= sagittal_strength else "sagittal"
    axis_gap = abs(lateral_strength - sagittal_strength)

    if dominant_axis == "lateral" and lateral_strength >= 0.2:
        left_heavier = left_right_delta > 0
        if LATERAL_VIEW_MODE == "front":
            label = "Left Lean" if left_heavier else "Right Lean"
        else:
            label = "Right Lean" if left_heavier else "Left Lean"
        dominance = lateral_strength
    elif dominant_axis == "sagittal" and sagittal_strength >= 0.14:
        label = "Forward Lean" if front_rear_delta > 0 else "Backward Lean"
        dominance = sagittal_strength
    else:
        label = "Ideal"
        dominance = max(lateral_strength, sagittal_strength)

    return {
        "label": label,
        "dominant_axis": dominant_axis,
        "dominance": round(float(dominance), 4),
        "lateral_strength": round(float(lateral_strength), 4),
        "sagittal_strength": round(float(sagittal_strength), 4),
        "axis_gap": round(float(axis_gap), 4),
        "left_right_delta": round(left_right_delta, 4),
        "front_rear_delta": round(front_rear_delta, 4),
        "view_mode": LATERAL_VIEW_MODE,
    }


def should_apply_heuristic_override(
    predicted_posture: str,
    confidence: float,
    heuristic_posture: Dict[str, object],
    faulty_sensors: list[str],
) -> tuple[bool, str]:
    heuristic_label = str(heuristic_posture["label"])
    dominant_axis = str(heuristic_posture["dominant_axis"])
    dominance = float(heuristic_posture["dominance"])
    lateral_strength = float(heuristic_posture.get("lateral_strength", 0.0))
    sagittal_strength = float(heuristic_posture.get("sagittal_strength", 0.0))
    axis_gap = float(heuristic_posture.get("axis_gap", 0.0))

    if heuristic_label in {"Unknown", "Ideal"}:
        return False, "heuristic-not-strong-enough"

    if (
        dominant_axis == "lateral"
        and predicted_posture not in {"Left Lean", "Right Lean"}
        and lateral_strength >= 0.28
        and axis_gap >= 0.12
    ):
        return True, "lateral-axis-dominates-over-ml"

    if (
        dominant_axis == "sagittal"
        and predicted_posture not in {"Forward Lean", "Backward Lean"}
        and sagittal_strength >= 0.18
        and axis_gap >= 0.08
    ):
        return True, "sagittal-axis-dominates-over-ml"

    if (
        dominant_axis == "lateral"
        and predicted_posture in {"Forward Lean", "Backward Lean"}
        and (sagittal_strength >= 0.18 or axis_gap < 0.12)
    ):
        return False, "keep-sagittal-ml-for-forward-backward"

    if (
        dominant_axis == "sagittal"
        and predicted_posture in {"Left Lean", "Right Lean"}
        and lateral_strength >= 0.22
        and axis_gap < 0.08
    ):
        return False, "keep-lateral-ml-when-axis-gap-small"

    if predicted_posture != heuristic_label and confidence < 0.62 and dominance >= 0.2 and axis_gap >= 0.1:
        return True, "low-confidence-ml-vs-strong-heuristic"

    if predicted_posture != heuristic_label and faulty_sensors and dominance >= 0.22 and axis_gap >= 0.1:
        return True, "faulty-sensors-favor-heuristic"

    return False, "ml-kept"


@app.post("/predict")
async def predict(request: PredictionRequest) -> Dict[str, object]:
    try:
        raw_sensors = {column: getattr(request, column) for column in SENSOR_COLUMNS}
        validation = sensor_validator.validate(request.deviceId, raw_sensors)
        processed_sensors = validation["processed_sensors"]
        current_sensor_snapshot = sanitize_current_sensors(raw_sensors)

        total_pressure = float(sum(processed_sensors.values()))
        occupancy_threshold = float(preprocessing_bundle.get("occupancy_threshold", 200.0))
        occupied = total_pressure >= occupancy_threshold

        bmi_value = request.bmi
        if bmi_value is None:
            bmi_value = compute_bmi(
                request.heightCm,
                request.weightKg,
                default_bmi=float(preprocessing_bundle.get("bmi_default", 22.0)),
            )

        if not occupied:
            stable = prediction_stabilizer.smooth(request.deviceId, "Unknown", 1.0, force_posture=True)
            return {
                "posture": "Unknown",
                "raw_posture": "Unknown",
                "confidence": 0.0,
                "occupied": False,
                "bmi": round(float(bmi_value), 4),
                "processed_sensors": processed_sensors,
                "current_sensor_snapshot": current_sensor_snapshot,
                "faulty_sensors": validation["faulty_sensors"],
                "sensor_health": validation["sensor_health"],
                "posture_source": "occupancy-guard",
                **stable,
            }

        feature_frame = build_input_frame(request, processed_sensors)
        current_feature_frame = build_input_frame(request, current_sensor_snapshot)
        runtime_validation = validate_runtime_configuration()
        if not runtime_validation["valid"]:
            return {
                "posture": "Unknown",
                "raw_posture": "Unknown",
                "confidence": 0.0,
                "occupied": occupied,
                "error": "Feature order or label mapping mismatch detected",
                "validation": runtime_validation,
            }
        imputer = preprocessing_bundle["imputer"]
        scaler = preprocessing_bundle["scaler"]
        transformed = scaler.transform(imputer.transform(feature_frame))

        probabilities = model.predict_proba(transformed)[0]
        predicted_posture = normalize_label(str(model.classes_[int(np.argmax(probabilities))]))
        confidence = float(np.max(probabilities))
        heuristic_posture = derive_rule_based_posture(current_feature_frame)
        override_applied, override_reason = should_apply_heuristic_override(
            predicted_posture,
            confidence,
            heuristic_posture,
            validation["faulty_sensors"],
        )
        final_raw_posture = heuristic_posture["label"] if override_applied else predicted_posture
        posture_source = "heuristic-override" if override_applied else "ml"
        stable = prediction_stabilizer.smooth(
            request.deviceId,
            final_raw_posture,
            max(confidence, float(heuristic_posture["dominance"])) if override_applied else confidence,
            force_posture=override_applied,
        )

        return {
            "posture": stable["stable_posture"],
            "raw_posture": final_raw_posture,
            "ml_raw_posture": predicted_posture,
            "confidence": round(confidence, 4),
            "occupied": True,
            "bmi": round(float(bmi_value), 4),
            "processed_sensors": processed_sensors,
            "current_sensor_snapshot": current_sensor_snapshot,
            "faulty_sensors": validation["faulty_sensors"],
            "sensor_health": validation["sensor_health"],
            "validation": runtime_validation,
            "heuristic_posture": heuristic_posture,
            "heuristic_override": override_applied,
            "heuristic_reason": override_reason,
            "posture_source": posture_source,
            **stable,
        }
    except Exception as exc:
        return {
            "posture": "Unknown",
            "raw_posture": "Unknown",
            "confidence": 0.0,
            "occupied": False,
            "error": str(exc),
        }


@app.get("/debug-prediction")
async def debug_prediction(
    deviceId: str = "chair01",
    fsr1: float = 0,
    fsr2: float = 0,
    fsr3: float = 0,
    fsr4: float = 0,
    fsr5: float = 0,
    fsr6: float = 0,
    fsr7: float = 0,
    fsr8: float = 0,
    fsr9: float = 0,
    bmi: Optional[float] = None,
    heightCm: Optional[float] = None,
    weightKg: Optional[float] = None,
) -> Dict[str, object]:
    request = PredictionRequest(
        deviceId=deviceId,
        fsr1=fsr1,
        fsr2=fsr2,
        fsr3=fsr3,
        fsr4=fsr4,
        fsr5=fsr5,
        fsr6=fsr6,
        fsr7=fsr7,
        fsr8=fsr8,
        fsr9=fsr9,
        bmi=bmi,
        heightCm=heightCm,
        weightKg=weightKg,
    )

    raw_sensors = {column: getattr(request, column) for column in SENSOR_COLUMNS}
    validation = sensor_validator.validate(request.deviceId, raw_sensors)
    processed_sensors = validation["processed_sensors"]
    current_sensor_snapshot = sanitize_current_sensors(raw_sensors)
    bmi_value = request.bmi if request.bmi is not None else compute_bmi(request.heightCm, request.weightKg, default_bmi=float(preprocessing_bundle.get("bmi_default", 22.0)))
    total_pressure = float(sum(processed_sensors.values()))
    occupied = total_pressure >= float(preprocessing_bundle.get("occupancy_threshold", 200.0))
    feature_frame = build_input_frame(request, processed_sensors)
    current_feature_frame = build_input_frame(request, current_sensor_snapshot)
    runtime_validation = validate_runtime_configuration()

    imputer = preprocessing_bundle["imputer"]
    scaler = preprocessing_bundle["scaler"]
    imputed = imputer.transform(feature_frame)
    scaled = scaler.transform(imputed)
    probabilities = model.predict_proba(scaled)[0]
    probability_map = {
        normalize_label(str(label)): round(float(probability), 6)
        for label, probability in zip(model.classes_, probabilities)
    }
    raw_prediction = normalize_label(str(model.classes_[int(np.argmax(probabilities))]))
    confidence = round(float(np.max(probabilities)), 6)
    heuristic_posture = derive_rule_based_posture(current_feature_frame)
    override_applied, override_reason = should_apply_heuristic_override(
        raw_prediction,
        confidence,
        heuristic_posture,
        validation["faulty_sensors"],
    )
    final_prediction = heuristic_posture["label"] if override_applied else raw_prediction

    return {
        "deviceId": request.deviceId,
        "raw_sensor_values": raw_sensors,
        "processed_sensor_values": processed_sensors,
        "current_sensor_snapshot": current_sensor_snapshot,
        "sensor_health": validation["sensor_health"],
        "bmi": None if bmi_value is None else round(float(bmi_value), 4),
        "occupied": occupied,
        "feature_order": {
            "expected_sensor_order": EXPECTED_SENSOR_ORDER,
            "saved_sensor_order": preprocessing_bundle.get("expected_sensor_order") or preprocessing_bundle.get("sensor_columns"),
            "engineered_feature_order": preprocessing_bundle["feature_columns"],
            "validation": runtime_validation["feature_order"],
        },
        "label_validation": runtime_validation["label_mapping"],
        "raw_features": dataframe_row_to_dict(feature_frame),
        "current_raw_features": dataframe_row_to_dict(current_feature_frame),
        "scaled_features": array_to_named_dict(preprocessing_bundle["feature_columns"], scaled[0]),
        "prediction_probabilities": probability_map,
        "predicted_class": int(np.argmax(probabilities)),
        "decoded_label": raw_prediction,
        "final_label": final_prediction,
        "confidence_score": confidence,
        "heuristic_posture": heuristic_posture,
        "heuristic_override": override_applied,
        "heuristic_reason": override_reason,
    }


@app.get("/sensor-health")
async def get_sensor_health(device_id: Optional[str] = Query(default=None)) -> Dict[str, object]:
    return sensor_validator.get_health(device_id)


@app.get("/model-stats")
async def get_model_stats() -> Dict[str, object]:
    stats = dict(model_stats or {})
    runtime_validation = validate_runtime_configuration()
    training_df = pd.read_csv(TRAINING_DATASET_PATH) if TRAINING_DATASET_PATH.exists() else pd.DataFrame(columns=SENSOR_COLUMNS)
    live_df = load_recent_live_payloads(PAYLOAD_LOG_PATH, last_n=200)
    stats["runtime_validation"] = runtime_validation
    stats["drift_report"] = build_distribution_report(training_df, live_df, SENSOR_COLUMNS)
    return stats


@app.get("/health")
async def health() -> Dict[str, object]:
    return {
        "status": "ok",
        "models_loaded": model is not None and preprocessing_bundle is not None,
        "model_path": str(MODEL_PATH),
        "preprocessing_path": str(PREPROCESSING_PATH),
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host=os.getenv("ML_SERVICE_HOST", "127.0.0.1"), port=int(os.getenv("ML_SERVICE_PORT", "5002")))
