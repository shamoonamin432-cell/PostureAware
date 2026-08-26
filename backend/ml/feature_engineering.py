from __future__ import annotations

from typing import Iterable, List, Sequence

import numpy as np
import pandas as pd


SENSOR_COLUMNS: List[str] = [f"fsr{i}" for i in range(1, 10)]
BODY_COLUMNS: List[str] = ["bmi"]


def safe_divide(numerator: pd.Series | float, denominator: pd.Series | float) -> pd.Series | float:
    if isinstance(denominator, pd.Series):
        return numerator / denominator.replace(0, np.nan)
    if denominator == 0:
        return 0.0
    return numerator / denominator


def compute_bmi(height_cm: float | None, weight_kg: float | None, default_bmi: float = 22.0) -> float:
    if not height_cm or not weight_kg or height_cm <= 0 or weight_kg <= 0:
        return float(default_bmi)
    height_m = height_cm / 100.0
    return float(round(weight_kg / (height_m * height_m), 4))


def bmi_category_code(bmi_value: float) -> int:
    if bmi_value < 18.5:
        return 0
    if bmi_value < 25:
        return 1
    if bmi_value < 30:
        return 2
    return 3


def ensure_sensor_columns(frame: pd.DataFrame, sensor_columns: Sequence[str] = SENSOR_COLUMNS) -> pd.DataFrame:
    df = frame.copy()
    for column in sensor_columns:
        if column not in df.columns:
            df[column] = 0.0
        df[column] = pd.to_numeric(df[column], errors="coerce")
    return df


def apply_thresholding(
    frame: pd.DataFrame,
    sensor_columns: Sequence[str] = SENSOR_COLUMNS,
    threshold: float = 100.0,
) -> pd.DataFrame:
    df = frame.copy()
    df.loc[:, sensor_columns] = df.loc[:, sensor_columns].mask(df.loc[:, sensor_columns] < threshold, 0.0)
    return df


def attach_bmi(
    frame: pd.DataFrame,
    default_bmi: float = 22.0,
    bmi_column: str = "bmi",
) -> pd.DataFrame:
    df = frame.copy()
    if bmi_column not in df.columns:
        df[bmi_column] = np.nan
    df[bmi_column] = pd.to_numeric(df[bmi_column], errors="coerce")

    height_candidates = ["heightCm", "height_cm", "height"]
    weight_candidates = ["weightKg", "weight_kg", "weight"]
    height_column = next((col for col in height_candidates if col in df.columns), None)
    weight_column = next((col for col in weight_candidates if col in df.columns), None)

    if height_column:
        df[height_column] = pd.to_numeric(df[height_column], errors="coerce")
    if weight_column:
        df[weight_column] = pd.to_numeric(df[weight_column], errors="coerce")

    if height_column and weight_column:
        missing_bmi_mask = df[bmi_column].isna()
        computed_bmi = (
            df[weight_column] / ((df[height_column] / 100.0).replace(0, np.nan) ** 2)
        )
        df.loc[missing_bmi_mask, bmi_column] = computed_bmi[missing_bmi_mask]

    if df[bmi_column].isna().all():
        df[bmi_column] = default_bmi
    else:
        df[bmi_column] = df[bmi_column].fillna(df[bmi_column].median()).fillna(default_bmi)

    return df


def build_feature_frame(
    frame: pd.DataFrame,
    sensor_columns: Sequence[str] = SENSOR_COLUMNS,
    bmi_column: str = "bmi",
) -> pd.DataFrame:
    df = ensure_sensor_columns(frame, sensor_columns=sensor_columns)
    df = attach_bmi(df, bmi_column=bmi_column)
    df = df.copy()

    df["front_pressure"] = df[["fsr1", "fsr2", "fsr3"]].sum(axis=1)
    df["middle_pressure"] = df[["fsr4", "fsr5", "fsr6"]].sum(axis=1)
    df["rear_pressure"] = df[["fsr7", "fsr8", "fsr9"]].sum(axis=1)

    df["left_pressure"] = df[["fsr1", "fsr4", "fsr7"]].sum(axis=1)
    df["center_pressure"] = df[["fsr2", "fsr5", "fsr8"]].sum(axis=1)
    df["right_pressure"] = df[["fsr3", "fsr6", "fsr9"]].sum(axis=1)

    df["total_pressure"] = df[list(sensor_columns)].sum(axis=1)
    df["pressure_mean"] = df[list(sensor_columns)].mean(axis=1)
    df["pressure_std"] = df[list(sensor_columns)].std(axis=1).fillna(0.0)
    df["pressure_max"] = df[list(sensor_columns)].max(axis=1)
    df["pressure_min"] = df[list(sensor_columns)].min(axis=1)

    total_non_zero = df["total_pressure"].replace(0, np.nan)
    df["front_ratio"] = safe_divide(df["front_pressure"], total_non_zero).fillna(0.0)
    df["middle_ratio"] = safe_divide(df["middle_pressure"], total_non_zero).fillna(0.0)
    df["rear_ratio"] = safe_divide(df["rear_pressure"], total_non_zero).fillna(0.0)
    df["left_ratio"] = safe_divide(df["left_pressure"], total_non_zero).fillna(0.0)
    df["center_ratio"] = safe_divide(df["center_pressure"], total_non_zero).fillna(0.0)
    df["right_ratio"] = safe_divide(df["right_pressure"], total_non_zero).fillna(0.0)

    df["front_minus_rear"] = df["front_pressure"] - df["rear_pressure"]
    df["left_minus_right"] = df["left_pressure"] - df["right_pressure"]
    df["center_minus_edges"] = df["center_pressure"] - ((df["left_pressure"] + df["right_pressure"]) / 2.0)
    df["diagonal_main"] = df[["fsr1", "fsr5", "fsr9"]].sum(axis=1)
    df["diagonal_secondary"] = df[["fsr3", "fsr5", "fsr7"]].sum(axis=1)
    df["diagonal_difference"] = df["diagonal_main"] - df["diagonal_secondary"]
    df["occupied_flag"] = (df["total_pressure"] > 0).astype(int)
    df["bmi_category"] = df[bmi_column].apply(bmi_category_code)

    return df


def get_feature_columns(
    sensor_columns: Sequence[str] = SENSOR_COLUMNS,
    bmi_column: str = "bmi",
) -> List[str]:
    return list(sensor_columns) + [
        bmi_column,
        "front_pressure",
        "middle_pressure",
        "rear_pressure",
        "left_pressure",
        "center_pressure",
        "right_pressure",
        "total_pressure",
        "pressure_mean",
        "pressure_std",
        "pressure_max",
        "pressure_min",
        "front_ratio",
        "middle_ratio",
        "rear_ratio",
        "left_ratio",
        "center_ratio",
        "right_ratio",
        "front_minus_rear",
        "left_minus_right",
        "center_minus_edges",
        "diagonal_main",
        "diagonal_secondary",
        "diagonal_difference",
        "occupied_flag",
        "bmi_category",
    ]
