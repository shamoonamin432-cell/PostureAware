import * as React from "react";
import { View, StyleSheet, ViewStyle } from "react-native";

interface AspectRatioProps {
  ratio?: number;
  style?: ViewStyle;
  children: React.ReactNode;
}

function AspectRatio({ ratio = 1, style, children }: AspectRatioProps) {
  return (
    <View style={[styles.container, { aspectRatio: ratio }, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
});

export { AspectRatio };

