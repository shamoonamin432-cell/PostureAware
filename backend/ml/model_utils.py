from __future__ import annotations

from dataclasses import dataclass
from typing import Dict, List

import numpy as np
from sklearn.base import BaseEstimator, ClassifierMixin
from sklearn.metrics import accuracy_score
from sklearn.model_selection import StratifiedShuffleSplit
from sklearn.neighbors import KNeighborsClassifier


@dataclass
class SubspaceModelInfo:
    feature_indices: np.ndarray
    validation_accuracy: float
    weight: float


class WeightedEnsembleSubspaceKNN(BaseEstimator, ClassifierMixin):
    def __init__(
        self,
        n_subspaces: int = 30,
        features_per_subspace: int = 5,
        n_neighbors: int = 5,
        metric: str = "euclidean",
        random_state: int = 42,
        validation_size: float = 0.2,
    ) -> None:
        self.n_subspaces = n_subspaces
        self.features_per_subspace = features_per_subspace
        self.n_neighbors = n_neighbors
        self.metric = metric
        self.random_state = random_state
        self.validation_size = validation_size

    def fit(self, X: np.ndarray, y: np.ndarray) -> "WeightedEnsembleSubspaceKNN":
        X = np.asarray(X)
        y = np.asarray(y)
        self.classes_ = np.unique(y)
        self._submodels: List[KNeighborsClassifier] = []
        self._subspaces: List[SubspaceModelInfo] = []
        rng = np.random.default_rng(self.random_state)

        splitter = StratifiedShuffleSplit(n_splits=1, test_size=self.validation_size, random_state=self.random_state)
        train_idx, val_idx = next(splitter.split(X, y))
        X_train, X_val = X[train_idx], X[val_idx]
        y_train, y_val = y[train_idx], y[val_idx]

        n_features = X.shape[1]
        feature_count = min(self.features_per_subspace, n_features)
        minkowski_power = 3 if self.metric == "minkowski" else 2

        for _ in range(self.n_subspaces):
            feature_indices = np.sort(rng.choice(n_features, size=feature_count, replace=False))
            knn = KNeighborsClassifier(
                n_neighbors=self.n_neighbors,
                metric=self.metric,
                p=minkowski_power,
                weights="distance",
            )
            knn.fit(X_train[:, feature_indices], y_train)
            predictions = knn.predict(X_val[:, feature_indices])
            validation_accuracy = accuracy_score(y_val, predictions)
            weight = max(validation_accuracy, 1e-3)

            self._submodels.append(knn)
            self._subspaces.append(
                SubspaceModelInfo(
                    feature_indices=feature_indices,
                    validation_accuracy=float(validation_accuracy),
                    weight=float(weight),
                )
            )

        return self

    def predict_proba(self, X: np.ndarray) -> np.ndarray:
        if not hasattr(self, "_submodels") or not self._submodels:
            raise ValueError("Model is not fitted yet.")

        X = np.asarray(X)
        combined = np.zeros((X.shape[0], len(self.classes_)), dtype=float)
        total_weight = 0.0

        for knn, subspace in zip(self._submodels, self._subspaces):
            probabilities = knn.predict_proba(X[:, subspace.feature_indices])
            aligned = np.zeros_like(combined)
            for class_index, class_label in enumerate(knn.classes_):
                target_index = np.where(self.classes_ == class_label)[0][0]
                aligned[:, target_index] = probabilities[:, class_index]
            combined += aligned * subspace.weight
            total_weight += subspace.weight

        if total_weight == 0:
            return np.full_like(combined, 1.0 / len(self.classes_))

        combined /= total_weight
        row_sums = combined.sum(axis=1, keepdims=True)
        row_sums[row_sums == 0] = 1.0
        return combined / row_sums

    def predict(self, X: np.ndarray) -> np.ndarray:
        probabilities = self.predict_proba(X)
        indices = np.argmax(probabilities, axis=1)
        return self.classes_[indices]

    def score(self, X: np.ndarray, y: np.ndarray) -> float:
        predictions = self.predict(X)
        return accuracy_score(y, predictions)

    @property
    def feature_usage_weights_(self) -> Dict[int, float]:
        usage: Dict[int, float] = {}
        if not hasattr(self, "_subspaces"):
            return usage
        for subspace in self._subspaces:
            for feature_index in subspace.feature_indices:
                usage[feature_index] = usage.get(feature_index, 0.0) + subspace.weight
        return usage
