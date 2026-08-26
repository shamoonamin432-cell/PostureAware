import * as React from "react";
import { View, StyleSheet, ViewStyle } from "react-native";

interface SeparatorProps {
  orientation?: "horizontal" | "vertical";
  decorative?: boolean;
  style?: ViewStyle;
}

function Separator({
  orientation = "horizontal",
  decorative = true,
  style,
}: SeparatorProps) {
  return (
    <View
      style={[
        styles.separator,
        orientation === "horizontal" ? styles.horizontal : styles.vertical,
        style,
      ]}
      role={decorative ? "none" : "separator"}
    />
  );
}

const styles = StyleSheet.create({
  separator: {
    backgroundColor: "#e2e8f0", // border
  },
  horizontal: {
    height: 1,
    width: "100%",
  },
  vertical: {
    height: "100%",
    width: 1,
  },
});

export { Separator };
