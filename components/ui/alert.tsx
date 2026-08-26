import * as React from "react";
import { View, Text, StyleSheet, ViewStyle, TextStyle } from "react-native";

// Simplified variant system for React Native
type AlertVariant = "default" | "destructive";

interface AlertProps {
  variant?: AlertVariant;
  style?: ViewStyle;
  children?: React.ReactNode;
}

function Alert({ variant = "default", style, children, ...props }: AlertProps) {
  const variantStyles =
    variant === "destructive" ? styles.alertDestructive : styles.alertDefault;

  return (
    <View
      role="alert"
      style={[styles.alert, variantStyles, style]}
      {...props}
    >
      {children}
    </View>
  );
}

interface AlertTitleProps {
  style?: TextStyle;
  children?: React.ReactNode;
}

function AlertTitle({ style, children, ...props }: AlertTitleProps) {
  return (
    <Text style={[styles.title, style]} {...props}>
      {children}
    </Text>
  );
}

interface AlertDescriptionProps {
  style?: TextStyle;
  children?: React.ReactNode;
}

function AlertDescription({ style, children, ...props }: AlertDescriptionProps) {
  return (
    <Text style={[styles.description, style]} {...props}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  alert: {
    width: "100%",
    borderRadius: 8,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
    flexDirection: "column",
  },
  alertDefault: {
    backgroundColor: "white",
    borderColor: "#e2e8f0",
  },
  alertDestructive: {
    backgroundColor: "white",
    borderColor: "#ef4444", // Red border for destructive
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
    color: "#0f172a",
  },
  description: {
    fontSize: 14,
    color: "#64748b",
    lineHeight: 20,
  },
});

export { Alert, AlertTitle, AlertDescription };

