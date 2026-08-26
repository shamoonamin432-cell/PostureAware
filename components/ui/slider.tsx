import * as React from "react";
import { View, StyleSheet, ViewStyle } from "react-native";

interface SliderProps {
  defaultValue?: number[];
  value?: number[];
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  onValueChange?: (value: number[]) => void;
  style?: ViewStyle;
}

function Slider({
  defaultValue = [0],
  value,
  min = 0,
  max = 100,
  step = 1,
  disabled = false,
  onValueChange,
  style,
}: SliderProps) {
  const currentValue = value || defaultValue;
  const percentage = ((currentValue[0] - min) / (max - min)) * 100;

  return (
    <View style={[styles.container, disabled && styles.disabled, style]}>
      <View style={styles.track}>
        <View style={[styles.range, { width: `${percentage}%` }]} />
      </View>
      <View
        style={[
          styles.thumb,
          {
            left: `${percentage}%`,
            transform: [{ translateX: -10 }],
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 20,
    justifyContent: "center",
    width: "100%",
  },
  track: {
    height: 4,
    width: "100%",
    borderRadius: 2,
    backgroundColor: "#e2e8f0", // secondary
    position: "absolute",
    top: 8, // (20-4)/2
    overflow: "hidden",
  },
  range: {
    height: "100%",
    backgroundColor: "#0f172a", // primary
  },
  thumb: {
    position: "absolute",
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#ffffff",
    borderWidth: 2,
    borderColor: "#0f172a", // primary
    top: 0,
  },
  disabled: {
    opacity: 0.5,
  },
});

export { Slider };
