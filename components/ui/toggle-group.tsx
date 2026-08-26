import * as React from "react";
import { View, StyleSheet, ViewStyle } from "react-native";
import { Toggle } from "./toggle";

interface ToggleGroupContextValue {
  value?: string | string[];
  onItemChange: (itemValue: string, pressed: boolean) => void;
  variant?: "default" | "outline";
  size?: "default" | "sm" | "lg";
  disabled?: boolean;
}

const ToggleGroupContext = React.createContext<ToggleGroupContextValue>({
  onItemChange: () => {},
  variant: "default",
  size: "default",
  disabled: false,
});

interface ToggleGroupProps {
  type?: "single" | "multiple";
  value?: string | string[];
  defaultValue?: string | string[];
  onValueChange?: (value: any) => void;
  variant?: "default" | "outline";
  size?: "default" | "sm" | "lg";
  disabled?: boolean;
  style?: ViewStyle;
  children?: React.ReactNode;
}

function ToggleGroup({
  type = "single",
  value: controlledValue,
  defaultValue,
  onValueChange,
  variant = "default",
  size = "default",
  disabled = false,
  style,
  children,
}: ToggleGroupProps) {
  const [uncontrolledValue, setUncontrolledValue] = React.useState(
    defaultValue || (type === "multiple" ? [] : undefined)
  );
  const value = controlledValue !== undefined ? controlledValue : uncontrolledValue;

  const onItemChange = (itemValue: string, pressed: boolean) => {
    let newValue;
    if (type === "single") {
      newValue = pressed ? itemValue : undefined;
      // If we want to enforce selection (radio-like), we might prevent deselect.
      // But standard toggle group allows empty.
    } else {
      const arrayValue = Array.isArray(value) ? [...value] : [];
      if (pressed) {
        if (!arrayValue.includes(itemValue)) arrayValue.push(itemValue);
      } else {
        const index = arrayValue.indexOf(itemValue);
        if (index > -1) arrayValue.splice(index, 1);
      }
      newValue = arrayValue;
    }

    if (controlledValue === undefined) {
      setUncontrolledValue(newValue);
    }
    onValueChange?.(newValue);
  };

  return (
    <ToggleGroupContext.Provider
      value={{
        value,
        onItemChange,
        variant,
        size,
        disabled,
      }}
    >
      <View style={[styles.group, style]}>{children}</View>
    </ToggleGroupContext.Provider>
  );
}

interface ToggleGroupItemProps {
  value: string;
  disabled?: boolean;
  style?: ViewStyle;
  children?: React.ReactNode;
}

function ToggleGroupItem({
  value: itemValue,
  disabled,
  style,
  children,
}: ToggleGroupItemProps) {
  const context = React.useContext(ToggleGroupContext);
  const pressed = Array.isArray(context.value)
    ? context.value.includes(itemValue)
    : context.value === itemValue;

  return (
    <Toggle
      pressed={pressed}
      onPressedChange={(newPressed) => {
        context.onItemChange(itemValue, newPressed);
      }}
      variant={context.variant}
      size={context.size}
      disabled={context.disabled || disabled}
      style={[styles.item, style]}
    >
      {children}
    </Toggle>
  );
}

const styles = StyleSheet.create({
  group: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  item: {
    // Optional item styling
  },
});

export { ToggleGroup, ToggleGroupItem };
