import * as React from "react";
import { Text, StyleSheet, TextProps, TextStyle } from "react-native";

interface LabelProps extends TextProps {
  style?: TextStyle;
  children: React.ReactNode;
}

function Label({ style, children, ...props }: LabelProps) {
  return (
    <Text style={[styles.label, style]} {...props}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: 14, // text-sm
    fontWeight: "500", // font-medium
    color: "#0f172a", // foreground
    // lineHeight: 14, // leading-none can be too tight on mobile, letting it be natural or slightly more
  },
});

export { Label };
