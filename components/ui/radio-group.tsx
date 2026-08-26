import * as React from "react";
import { View, TouchableOpacity, StyleSheet, ViewStyle } from "react-native";

interface RadioGroupContextValue {
  value?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
}

const RadioGroupContext = React.createContext<RadioGroupContextValue>({});

interface RadioGroupProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  style?: ViewStyle;
  children?: React.ReactNode;
}

function RadioGroup({
  value: controlledValue,
  defaultValue,
  onValueChange,
  disabled = false,
  style,
  children,
}: RadioGroupProps) {
  const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue);
  const value = controlledValue !== undefined ? controlledValue : uncontrolledValue;

  const handleValueChange = (newValue: string) => {
    if (controlledValue === undefined) {
      setUncontrolledValue(newValue);
    }
    onValueChange?.(newValue);
  };

  return (
    <RadioGroupContext.Provider
      value={{
        value,
        onValueChange: handleValueChange,
        disabled,
      }}
    >
      <View style={[styles.group, style]}>{children}</View>
    </RadioGroupContext.Provider>
  );
}

interface RadioGroupItemProps {
  value: string;
  disabled?: boolean;
  style?: ViewStyle;
}

function RadioGroupItem({
  value: itemValue,
  disabled,
  style,
}: RadioGroupItemProps) {
  const context = React.useContext(RadioGroupContext);
  const checked = context.value === itemValue;

  return (
    <TouchableOpacity
      onPress={() => {
        if (!context.disabled && !disabled) {
          context.onValueChange?.(itemValue);
        }
      }}
      disabled={context.disabled || disabled}
      style={[
        styles.item,
        checked && styles.itemChecked,
        (context.disabled || disabled) && styles.disabled,
        style,
      ]}
      role="radio"
      aria-checked={checked}
    >
      {checked && <View style={styles.indicator} />}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  group: {
    gap: 8,
  },
  item: {
    height: 16,
    width: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#0f172a", // primary
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "transparent",
  },
  itemChecked: {
    // Active state styles if needed
  },
  indicator: {
    height: 8,
    width: 8,
    borderRadius: 4,
    backgroundColor: "#0f172a", // primary
  },
  disabled: {
    opacity: 0.5,
  },
});

export { RadioGroup, RadioGroupItem };
