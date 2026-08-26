import * as React from "react";
import { TouchableOpacity, Text, StyleSheet, ViewStyle, TextStyle } from "react-native";

interface ToggleProps {
  pressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  variant?: "default" | "outline";
  size?: "default" | "sm" | "lg";
  disabled?: boolean;
  style?: ViewStyle;
  children?: React.ReactNode;
}

function Toggle({
  pressed = false,
  onPressedChange,
  variant = "default",
  size = "default",
  disabled = false,
  style,
  children,
}: ToggleProps) {
  return (
    <TouchableOpacity
      onPress={() => !disabled && onPressedChange?.(!pressed)}
      disabled={disabled}
      style={[
        styles.base,
        variant === "default" ? styles.variantDefault : styles.variantOutline,
        size === "default" ? styles.sizeDefault : size === "sm" ? styles.sizeSm : styles.sizeLg,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
      role="switch"
      aria-checked={pressed}
    >
      {typeof children === "string" ? (
        <Text style={[styles.text, pressed && styles.textPressed]}>{children}</Text>
      ) : (
        children
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 6,
  },
  variantDefault: {
    backgroundColor: "transparent",
  },
  variantOutline: {
    borderWidth: 1,
    borderColor: "#e2e8f0", // input
    backgroundColor: "transparent",
  },
  pressed: {
    backgroundColor: "#f1f5f9", // accent
  },
  disabled: {
    opacity: 0.5,
  },
  sizeDefault: {
    height: 36, // h-9
    paddingHorizontal: 12, // px-3
    minWidth: 36,
  },
  sizeSm: {
    height: 32, // h-8
    paddingHorizontal: 6, // px-1.5
    minWidth: 32,
  },
  sizeLg: {
    height: 40, // h-10
    paddingHorizontal: 10, // px-2.5
    minWidth: 40,
  },
  text: {
    fontSize: 14,
    fontWeight: "500",
    color: "#64748b", // muted-foreground
  },
  textPressed: {
    color: "#0f172a", // accent-foreground
  },
});

export { Toggle };
