from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Dict, Tuple

import joblib
import numpy as np
import pandas as pd
from sklearn.impute import SimpleImputer
from sklearn.inspection import permutation_importance
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
)
from sklearn.model_selection import GridSearchCV, StratifiedKFold, cross_val_score, train_test_split
from sklearn.preprocessing import StandardScaler

try:
    from .feature_engineering import (
        SENSOR_COLUMNS,
        apply_thresholding,
        attach_bmi,
        build_feature_frame,
        get_feature_columns,
    )
    from .model_utils import WeightedEnsembleSubspaceKNN
except ImportError:
    from feature_engineering import (
        SENSOR_COLUMNS,
        apply_thresholding,
        attach_bmi,
        build_feature_frame,
        get_feature_columns,
    )
    from model_utils import WeightedEnsembleSubspaceKNN


LABEL_MAP = {
    0: "Ideal",
    1: "Forward Lean",
    2: "Backward Lean",
    3: "Left Lean",
    4: "Right Lean",
}

LEGACY_LABEL_MAP = {
    "Correct Posture": "Ideal",
    "Ideal": "Ideal",
    "Forward": "Forward Lean",
    "Backward": "Backward Lean",
    "Left": "Left Lean",
    "Right": "Right Lean",
}


def infer_target_column(df: pd.DataFrame) -> str:
    for candidate in ("posture", "label", "target"):
        if candidate in df.columns:
            return candidate
    raise ValueError("No target column found. Expected one of: posture, label, target")


def normalize_target(df: pd.DataFrame, target_column: str) -> pd.Series:
    target = df[target_column]
    if pd.api.types.is_numeric_dtype(target):
        return target.map(lambda value: LABEL_MAP.get(int(value), str(value)))
    return target.astype(str).str.strip().map(lambda value: LEGACY_LABEL_MAP.get(value, value))


def remove_iqr_outliers(df: pd.DataFrame, columns: list[str]) -> Tuple[pd.DataFrame, int]:
    q1 = df[columns].quantile(0.25)
    q3 = df[columns].quantile(0.75)
    iqr = q3 - q1
    lower = q1 - 1.5 * iqr
    upper = q3 + 1.5 * iqr
    mask = ~((df[columns] < lower) | (df[columns] > upper)).any(axis=1)
    filtered = df.loc[mask].copy()
    return filtered, int((~mask).sum())


def prepare_training_data(df: pd.DataFrame) -> Tuple[pd.DataFrame, Dict[str, object]]:
    summary: Dict[str, object] = {
        "rows_before": int(len(df)),
        "duplicates_removed": 0,
        "outliers_removed": 0,
        "used_bmi_fallback": False,
    }

    target_column = infer_target_column(df)
    df = df.copy()
    df["target_posture"] = normalize_target(df, target_column)

    deduplicated = df.drop_duplicates()
    summary["duplicates_removed"] = int(len(df) - len(deduplicated))
    df = deduplicated

    for column in SENSOR_COLUMNS:
        if column not in df.columns:
            df[column] = 0.0
        df[column] = pd.to_numeric(df[column], errors="coerce")

    df = attach_bmi(df, default_bmi=22.0)
    summary["used_bmi_fallback"] = bool("bmi" not in df.columns or df["bmi"].nunique(dropna=True) <= 1)

    df = apply_thresholding(df, threshold=100.0)
    df = build_feature_frame(df)
    feature_columns = get_feature_columns()

    impute_columns = SENSOR_COLUMNS + ["bmi"]
    df.loc[:, impute_columns] = SimpleImputer(strategy="median").fit_transform(df[impute_columns])
    df = build_feature_frame(df)

    df, outliers_removed = remove_iqr_outliers(df, SENSOR_COLUMNS + ["bmi"])
    summary["outliers_removed"] = outliers_removed
    summary["rows_after"] = int(len(df))
    summary["target_column"] = target_column
    summary["feature_columns"] = feature_columns
    summary["class_distribution"] = df["target_posture"].value_counts().to_dict()

    return df, summary


def evaluate_model(model, X_test, y_test, feature_names: list[str]) -> Dict[str, object]:
    y_pred = model.predict(X_test)
    probabilities = model.predict_proba(X_test)

    metrics: Dict[str, object] = {
        "accuracy": float(accuracy_score(y_test, y_pred)),
        "precision_weighted": float(precision_score(y_test, y_pred, average="weighted", zero_division=0)),
        "recall_weighted": float(recall_score(y_test, y_pred, average="weighted", zero_division=0)),
        "f1_weighted": float(f1_score(y_test, y_pred, average="weighted", zero_division=0)),
        "classification_report": classification_report(y_test, y_pred, output_dict=True, zero_division=0),
        "confusion_matrix": confusion_matrix(y_test, y_pred).tolist(),
    }

    try:
        metrics["roc_auc_ovr_weighted"] = float(
            roc_auc_score(y_test, probabilities, multi_class="ovr", average="weighted", labels=model.classes_)
        )
    except ValueError:
        metrics["roc_auc_ovr_weighted"] = None

    permutation = permutation_importance(
        model,
        X_test,
        y_test,
        n_repeats=8,
        random_state=42,
        scoring="accuracy",
    )
    sorted_indices = np.argsort(permutation.importances_mean)[::-1]
    metrics["feature_importance"] = [
        {
            "feature": feature_names[index],
            "importance_mean": float(permutation.importances_mean[index]),
            "importance_std": float(permutation.importances_std[index]),
        }
        for index in sorted_indices[:15]
    ]

    return metrics


def train_pipeline(dataset_path: Path, output_dir: Path) -> Dict[str, object]:
    df = pd.read_csv(dataset_path)
    prepared_df, data_summary = prepare_training_data(df)
    feature_columns = data_summary["feature_columns"]

    X = prepared_df[feature_columns].values
    y = prepared_df["target_posture"].values

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.2,
        stratify=y,
        random_state=42,
    )

    imputer = SimpleImputer(strategy="median")
    scaler = StandardScaler()

    X_train_imputed = imputer.fit_transform(X_train)
    X_test_imputed = imputer.transform(X_test)
    X_train_scaled = scaler.fit_transform(X_train_imputed)
    X_test_scaled = scaler.transform(X_test_imputed)

    estimator = WeightedEnsembleSubspaceKNN(random_state=42)
    param_grid = {
        "n_subspaces": [20, 30, 50],
        "features_per_subspace": [4, 5, 6],
        "n_neighbors": [3, 5, 7, 9],
        "metric": ["euclidean", "manhattan", "minkowski"],
    }
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    grid = GridSearchCV(
        estimator=estimator,
        param_grid=param_grid,
        cv=cv,
        scoring="accuracy",
        n_jobs=-1,
        verbose=1,
    )
    grid.fit(X_train_scaled, y_train)

    best_model = grid.best_estimator_
    metrics = evaluate_model(best_model, X_test_scaled, y_test, feature_columns)
    cv_scores = cross_val_score(best_model, scaler.transform(imputer.transform(X)), y, cv=cv, scoring="accuracy", n_jobs=-1)

    model_stats = {
        "best_params": grid.best_params_,
        "best_cv_accuracy": float(grid.best_score_),
        "cross_validation_scores": [float(score) for score in cv_scores],
        "cross_validation_mean": float(np.mean(cv_scores)),
        "cross_validation_std": float(np.std(cv_scores)),
        "data_summary": data_summary,
        "expected_label_map": LABEL_MAP,
        "metrics": metrics,
    }

    output_dir.mkdir(parents=True, exist_ok=True)
    joblib.dump(best_model, output_dir / "ensemble_subspace_knn.joblib")
    joblib.dump(
        {
            "imputer": imputer,
            "scaler": scaler,
            "feature_columns": feature_columns,
            "sensor_columns": SENSOR_COLUMNS,
            "expected_sensor_order": SENSOR_COLUMNS,
            "expected_label_map": LABEL_MAP,
            "occupancy_threshold": 200.0,
            "bmi_default": 22.0,
            "sensor_threshold": 100.0,
        },
        output_dir / "preprocessing_bundle.joblib",
    )
    joblib.dump(model_stats, output_dir / "model_stats.joblib")
    (output_dir / "model_stats.json").write_text(json.dumps(model_stats, indent=2), encoding="utf-8")
    return model_stats


def main() -> None:
    parser = argparse.ArgumentParser(description="Train the production Ensemble Subspace KNN posture model.")
    parser.add_argument(
        "--dataset",
        default=str(Path(__file__).resolve().parents[1] / "dataset" / "posture_dataset_4_refined.csv"),
        help="Path to the CSV dataset",
    )
    parser.add_argument(
        "--output-dir",
        default=str(Path(__file__).resolve().parents[1] / "models"),
        help="Directory where trained artifacts will be stored",
    )
    args = parser.parse_args()

    stats = train_pipeline(Path(args.dataset), Path(args.output_dir))
    print(json.dumps({
        "best_params": stats["best_params"],
        "best_cv_accuracy": stats["best_cv_accuracy"],
        "test_accuracy": stats["metrics"]["accuracy"],
        "test_f1_weighted": stats["metrics"]["f1_weighted"],
    }, indent=2))


if __name__ == "__main__":
    main()
