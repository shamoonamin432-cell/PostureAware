from __future__ import annotations

from collections import defaultdict, deque
from copy import deepcopy
from typing import Deque, Dict, List

import math

try:
    from .feature_engineering import SENSOR_COLUMNS
except ImportError:
    from feature_engineering import SENSOR_COLUMNS


class SensorValidator:
    def __init__(
        self,
        window_size: int = 5,
        stuck_limit: int = 8,
        disconnected_limit: int = 8,
        min_value: float = 0.0,
        max_value: float = 4095.0,
        threshold: float = 100.0,
    ) -> None:
        self.window_size = window_size
        self.stuck_limit = stuck_limit
        self.disconnected_limit = disconnected_limit
        self.min_value = min_value
        self.max_value = max_value
        self.threshold = threshold
        self._state: Dict[str, Dict[str, object]] = {}

    def _ensure_device_state(self, device_id: str) -> Dict[str, object]:
        if device_id not in self._state:
            self._state[device_id] = {
                "last_valid": {column: 0.0 for column in SENSOR_COLUMNS},
                "recent": {column: deque(maxlen=self.window_size) for column in SENSOR_COLUMNS},
                "repeat_counts": defaultdict(int),
                "zero_counts": defaultdict(int),
                "last_filtered": {column: None for column in SENSOR_COLUMNS},
                "samples_processed": 0,
                "fault_counts": defaultdict(int),
                "latest_health": {},
            }
        return self._state[device_id]

    def validate(self, device_id: str, sensors: Dict[str, float | None]) -> Dict[str, object]:
        state = self._ensure_device_state(device_id)
        processed: Dict[str, float] = {}
        sensor_health: Dict[str, Dict[str, object]] = {}
        faulty_sensors: List[str] = []

        state["samples_processed"] += 1
        other_active_hint = any((sensors.get(column) or 0) > self.threshold for column in SENSOR_COLUMNS)

        for column in SENSOR_COLUMNS:
            raw_value = sensors.get(column)
            status_flags: List[str] = []
            replacement_used = False

            if raw_value is None or (isinstance(raw_value, float) and math.isnan(raw_value)):
                raw_value = state["last_valid"][column]
                replacement_used = True
                status_flags.append("missing")
            else:
                try:
                    raw_value = float(raw_value)
                except (TypeError, ValueError):
                    raw_value = state["last_valid"][column]
                    replacement_used = True
                    status_flags.append("invalid_type")

            if raw_value < self.min_value or raw_value > self.max_value:
                raw_value = state["last_valid"][column]
                replacement_used = True
                status_flags.append("impossible")

            if raw_value < self.threshold:
                raw_value = 0.0

            recent_window: Deque[float] = state["recent"][column]
            recent_window.append(raw_value)
            filtered_value = round(sum(recent_window) / len(recent_window), 2)

            last_filtered = state["last_filtered"][column]
            if last_filtered is not None and filtered_value == last_filtered:
                state["repeat_counts"][column] += 1
            else:
                state["repeat_counts"][column] = 0

            if filtered_value == 0:
                state["zero_counts"][column] += 1
            else:
                state["zero_counts"][column] = 0

            if state["repeat_counts"][column] >= self.stuck_limit and filtered_value > 0:
                status_flags.append("stuck")
            if state["zero_counts"][column] >= self.disconnected_limit and other_active_hint:
                status_flags.append("disconnected")

            if filtered_value > 0:
                state["last_valid"][column] = filtered_value

            state["last_filtered"][column] = filtered_value
            processed[column] = filtered_value

            is_faulty = len(status_flags) > 0
            if is_faulty:
                faulty_sensors.append(column)
                state["fault_counts"][column] += 1

            sensor_health[column] = {
                "raw_value": raw_value,
                "filtered_value": filtered_value,
                "status": "faulty" if is_faulty else "healthy",
                "flags": status_flags,
                "replacement_used": replacement_used,
                "stuck_count": state["repeat_counts"][column],
                "zero_count": state["zero_counts"][column],
                "fault_count": state["fault_counts"][column],
            }

        summary = {
            "deviceId": device_id,
            "healthySensors": len(SENSOR_COLUMNS) - len(set(faulty_sensors)),
            "faultySensors": sorted(set(faulty_sensors)),
            "samplesProcessed": state["samples_processed"],
            "sensors": sensor_health,
        }
        state["latest_health"] = summary

        return {
            "device_id": device_id,
            "processed_sensors": processed,
            "faulty_sensors": sorted(set(faulty_sensors)),
            "sensor_health": summary,
        }

    def get_health(self, device_id: str | None = None) -> Dict[str, object]:
        if device_id:
            state = self._state.get(device_id)
            if not state:
                return {"deviceId": device_id, "healthySensors": 0, "faultySensors": [], "samplesProcessed": 0, "sensors": {}}
            return deepcopy(state["latest_health"])

        return {
            "devices": {
                key: deepcopy(value["latest_health"])
                for key, value in self._state.items()
            }
        }
