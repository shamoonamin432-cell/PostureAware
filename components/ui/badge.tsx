import * as React from "react";
import { View, Text, StyleSheet, ViewStyle, TextStyle } from "react-native";

type BadgeVariant = "default" | "secondary" | "destructive" | "outline";

interface BadgeProps {
  variant?: BadgeVariant;
  style?: ViewStyle;
  textStyle?: TextStyle;
  children: React.ReactNode;
}

function Badge({ variant = "default", style, textStyle, children }: BadgeProps) {
  const getBadgeStyle = () => {
    switch (variant) {
      case "secondary":
        return styles.secondary;
      case "destructive":
        return styles.destructive;
      case "outline":
        return styles.outline;
      default:
        return styles.default;
    }
  };

  const getTextStyle = () => {
    switch (variant) {
      case "secondary":
        return styles.secondaryText;
      case "destructive":
        return styles.destructiveText;
      case "outline":
        return styles.outlineText;
      default:
        return styles.defaultText;
    }
  };

  return (
    <View style={[styles.badge, getBadgeStyle(), style]}>
      <Text style={[styles.text, getTextStyle(), textStyle]}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "transparent",
  },
  text: {
    fontSize: 12,
    fontWeight: "600",
  },
  default: {
    backgroundColor: "#0f172a", // primary
  },
  defaultText: {
    color: "#f8fafc", // primary-foreground
  },
  secondary: {
    backgroundColor: "#f1f5f9", // secondary
  },
  secondaryText: {
    color: "#0f172a", // secondary-foreground
  },
  destructive: {
    backgroundColor: "#ef4444", // destructive
  },
  destructiveText: {
    color: "#f8fafc", // destructive-foreground
  },
  outline: {
    backgroundColor: "transparent",
    borderColor: "#e2e8f0", // border
  },
  outlineText: {
    color: "#0f172a", // foreground
  },
});

export { Badge };

