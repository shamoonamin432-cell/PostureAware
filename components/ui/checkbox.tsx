import * as React from "react";
import { TouchableOpacity, StyleSheet, ViewStyle } from "react-native";
import { Check } from "lucide-react-native";

interface CheckboxProps {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  style?: ViewStyle;
}

function Checkbox({
  checked = false,
  onCheckedChange,
  disabled = false,
  style,
}: CheckboxProps) {
  return (
    <TouchableOpacity
      onPress={() => onCheckedChange?.(!checked)}
      disabled={disabled}
      style={[
        styles.checkbox,
        checked && styles.checked,
        disabled && styles.disabled,
        style,
      ]}
      role="checkbox"
      aria-checked={checked}
    >
      {checked && <Check size={12} color="#ffffff" strokeWidth={3} />}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  checkbox: {
    width: 16, // size-4
    height: 16,
    borderWidth: 1,
    borderColor: "#0f172a", // border/primary
    borderRadius: 4,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "transparent",
  },
  checked: {
    backgroundColor: "#0f172a", // primary
    borderColor: "#0f172a",
  },
  disabled: {
    opacity: 0.5,
  },
});

export { Checkbox };
