from __future__ import annotations

import json
from pathlib import Path
from typing import Dict, Iterable, List

import numpy as np
import pandas as pd


EXPECTED_SENSOR_ORDER: List[str] = [f"fsr{i}" for i in range(1, 10)]
EXPECTED_LABEL_MAP: Dict[int, str] = {
    0: "Ideal",
    1: "Forward Lean",
    2: "Backward Lean",
    3: "Left Lean",
    4: "Right Lean",
}


def validate_feature_order(sensor_order: Iterable[str]) -> Dict[str, object]:
    provided = list(sensor_order)
    return {
        "expected": EXPECTED_SENSOR_ORDER,
        "provided": provided,
        "matches": provided == EXPECTED_SENSOR_ORDER,
        "missing": [feature for feature in EXPECTED_SENSOR_ORDER if feature not in provided],
        "unexpected": [feature for feature in provided if feature not in EXPECTED_SENSOR_ORDER],
    }


def validate_label_mapping(model_classes: Iterable[str]) -> Dict[str, object]:
    expected_labels = list(EXPECTED_LABEL_MAP.values())
    provided_labels = list(model_classes)
    return {
        "expected": EXPECTED_LABEL_MAP,
        "model_classes": provided_labels,
        "matches_set": set(expected_labels) == set(provided_labels),
        "missing_labels": [label for label in expected_labels if label not in provided_labels],
        "unexpected_labels": [label for label in provided_labels if label not in expected_labels],
    }


def dataframe_row_to_dict(frame: pd.DataFrame) -> Dict[str, float]:
    if frame.empty:
        return {}
    row = frame.iloc[0].to_dict()
    return {
        key: float(value) if isinstance(value, (np.floating, np.integer)) else value
        for key, value in row.items()
    }


def array_to_named_dict(columns: List[str], values: np.ndarray) -> Dict[str, float]:
    flat_values = np.asarray(values).reshape(-1)
    result: Dict[str, float] = {}
    for column, value in zip(columns, flat_values):
        result[column] = float(value)
    return result


def load_recent_live_payloads(log_file: Path, last_n: int = 200) -> pd.DataFrame:
    if not log_file.exists():
        return pd.DataFrame(columns=EXPECTED_SENSOR_ORDER)

    rows = []
    lines = [line for line in log_file.read_text(encoding="utf-8", errors="ignore").splitlines() if line.strip()]
    for line in lines[-last_n:]:
        try:
            payload_json = line.split("] ", 1)[1]
            payload = json.loads(payload_json)
        except Exception:
            continue
        row = {column: float(payload.get(column, 0) or 0) for column in EXPECTED_SENSOR_ORDER}
        rows.append(row)

    return pd.DataFrame(rows, columns=EXPECTED_SENSOR_ORDER)


def build_distribution_report(training_df: pd.DataFrame, live_df: pd.DataFrame, columns: List[str]) -> Dict[str, object]:
    report: Dict[str, object] = {}
    if training_df.empty:
        return {"error": "training dataframe is empty"}

    for column in columns:
        train_series = pd.to_numeric(training_df[column], errors="coerce").fillna(0)
        live_series = pd.to_numeric(live_df[column], errors="coerce").fillna(0) if not live_df.empty else pd.Series(dtype=float)

        report[column] = {
            "training": {
                "mean": float(train_series.mean()),
                "median": float(train_series.median()),
                "std": float(train_series.std(ddof=0)),
                "min": float(train_series.min()),
                "max": float(train_series.max()),
            },
            "live": {
                "mean": float(live_series.mean()) if not live_series.empty else None,
                "median": float(live_series.median()) if not live_series.empty else None,
                "std": float(live_series.std(ddof=0)) if not live_series.empty else None,
                "min": float(live_series.min()) if not live_series.empty else None,
                "max": float(live_series.max()) if not live_series.empty else None,
            },
        }

    return report
