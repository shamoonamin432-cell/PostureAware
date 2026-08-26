import * as React from "react";
import { View, TouchableOpacity, Text, StyleSheet, ViewStyle } from "react-native";

interface TabsContextValue {
  value?: string;
  onValueChange?: (value: string) => void;
}

const TabsContext = React.createContext<TabsContextValue>({});

interface TabsProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  style?: ViewStyle;
  children?: React.ReactNode;
}

function Tabs({
  value: controlledValue,
  defaultValue,
  onValueChange,
  style,
  children,
}: TabsProps) {
  const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue);
  const value = controlledValue !== undefined ? controlledValue : uncontrolledValue;

  const handleValueChange = (newValue: string) => {
    if (controlledValue === undefined) {
      setUncontrolledValue(newValue);
    }
    onValueChange?.(newValue);
  };

  return (
    <TabsContext.Provider value={{ value, onValueChange: handleValueChange }}>
      <View style={[styles.root, style]}>{children}</View>
    </TabsContext.Provider>
  );
}

interface TabsListProps {
  style?: ViewStyle;
  children?: React.ReactNode;
}

function TabsList({ style, children }: TabsListProps) {
  return <View style={[styles.list, style]}>{children}</View>;
}

interface TabsTriggerProps {
  value: string;
  disabled?: boolean;
  style?: ViewStyle;
  children?: React.ReactNode;
}

function TabsTrigger({ value, disabled = false, style, children }: TabsTriggerProps) {
  const context = React.useContext(TabsContext);
  const isActive = context.value === value;

  return (
    <TouchableOpacity
      onPress={() => !disabled && context.onValueChange?.(value)}
      disabled={disabled}
      style={[
        styles.trigger,
        isActive && styles.triggerActive,
        disabled && styles.disabled,
        style,
      ]}
      role="tab"
      aria-selected={isActive}
    >
      {typeof children === "string" ? (
        <Text style={[styles.triggerText, isActive && styles.triggerTextActive]}>{children}</Text>
      ) : (
        children
      )}
    </TouchableOpacity>
  );
}

interface TabsContentProps {
  value: string;
  style?: ViewStyle;
  children?: React.ReactNode;
}

function TabsContent({ value, style, children }: TabsContentProps) {
  const context = React.useContext(TabsContext);
  const isActive = context.value === value;

  if (!isActive) return null;

  return <View style={[styles.content, style]} role="tabpanel">{children}</View>;
}

const styles = StyleSheet.create({
  root: {},
  list: {
    flexDirection: "row",
    backgroundColor: "#f1f5f9", // muted
    padding: 4,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  trigger: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 4,
  },
  triggerActive: {
    backgroundColor: "#ffffff", // background
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
    elevation: 1,
  },
  triggerText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#64748b", // muted-foreground
  },
  triggerTextActive: {
    color: "#0f172a", // foreground
  },
  content: {
    marginTop: 8,
  },
  disabled: {
    opacity: 0.5,
  },
});

export { Tabs, TabsList, TabsTrigger, TabsContent };
