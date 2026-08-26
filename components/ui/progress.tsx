import * as React from "react";
import { View, StyleSheet, ViewStyle } from "react-native";

interface ProgressProps {
  value?: number;
  max?: number;
  style?: ViewStyle;
}

function Progress({ value = 0, max = 100, style }: ProgressProps) {
  const percentage = Math.min(Math.max(value || 0, 0), max) / max * 100;

  return (
    <View style={[styles.progress, style]} role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={value}>
      <View style={[styles.indicator, { width: `${percentage}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  progress: {
    height: 8, // h-2
    width: "100%",
    backgroundColor: "rgba(15, 23, 42, 0.2)", // bg-primary/20
    borderRadius: 9999, // rounded-full
    overflow: "hidden",
  },
  indicator: {
    height: "100%",
    backgroundColor: "#0f172a", // bg-primary
    borderRadius: 9999,
  },
});

export { Progress };
