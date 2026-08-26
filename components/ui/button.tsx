import * as React from "react";
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  ActivityIndicator,
  View,
} from "react-native";

type ButtonVariant =
  | "default"
  | "destructive"
  | "outline"
  | "secondary"
  | "ghost"
  | "link";

type ButtonSize = "default" | "sm" | "lg" | "icon";

interface ButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  style?: ViewStyle;
  textStyle?: TextStyle;
  children?: React.ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  loading?: boolean;
  asChild?: boolean; // Kept for API compatibility but not fully supported in RN like Radix
}

function Button({
  variant = "default",
  size = "default",
  style,
  textStyle,
  children,
  onPress,
  disabled = false,
  loading = false,
  asChild = false,
  ...props
}: ButtonProps) {
  const getVariantStyle = (): ViewStyle => {
    switch (variant) {
      case "destructive":
        return styles.destructive;
      case "outline":
        return styles.outline;
      case "secondary":
        return styles.secondary;
      case "ghost":
        return styles.ghost;
      case "link":
        return styles.link;
      default:
        return styles.default;
    }
  };

  const getSizeStyle = (): ViewStyle => {
    switch (size) {
      case "sm":
        return styles.sizeSm;
      case "lg":
        return styles.sizeLg;
      case "icon":
        return styles.sizeIcon;
      default:
        return styles.sizeDefault;
    }
  };

  const getTextStyle = (): TextStyle => {
    switch (variant) {
      case "destructive":
        return styles.textDestructive;
      case "outline":
        return styles.textOutline;
      case "secondary":
        return styles.textSecondary;
      case "ghost":
        return styles.textGhost;
      case "link":
        return styles.textLink;
      default:
        return styles.textDefault;
    }
  };

  if (asChild) {
    // If asChild is true, we just render the children.
    // In a real Radix port, we'd clone the element and merge props.
    // For now, we assume the child handles its own touchable if needed,
    // or we wrap it.
    return <View style={[style]} {...props}>{children}</View>;
  }

  return (
    <TouchableOpacity
      style={[
        styles.base,
        getVariantStyle(),
        getSizeStyle(),
        disabled && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
      {...props}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={
            variant === "outline" || variant === "ghost" || variant === "secondary"
              ? "#0f172a"
              : "#ffffff"
          }
          style={{ marginRight: 8 }}
        />
      ) : null}
      {typeof children === "string" ? (
        <Text style={[styles.textBase, getTextStyle(), textStyle]}>
          {children}
        </Text>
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
  disabled: {
    opacity: 0.5,
  },
  // Variants
  default: {
    backgroundColor: "#0f172a", // primary
  },
  destructive: {
    backgroundColor: "#ef4444", // destructive
  },
  outline: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#e2e8f0", // input
  },
  secondary: {
    backgroundColor: "#f1f5f9", // secondary
  },
  ghost: {
    backgroundColor: "transparent",
  },
  link: {
    backgroundColor: "transparent",
  },
  // Sizes
  sizeDefault: {
    height: 40, // h-10
    paddingHorizontal: 16, // px-4
    paddingVertical: 8, // py-2
  },
  sizeSm: {
    height: 36, // h-9
    paddingHorizontal: 12, // px-3
  },
  sizeLg: {
    height: 44, // h-11
    paddingHorizontal: 32, // px-8
  },
  sizeIcon: {
    height: 40, // h-10
    width: 40, // w-10
    padding: 0,
  },
  // Text Styles
  textBase: {
    fontSize: 14,
    fontWeight: "500",
  },
  textDefault: {
    color: "#ffffff", // primary-foreground
  },
  textDestructive: {
    color: "#ffffff", // destructive-foreground
  },
  textOutline: {
    color: "#0f172a", // accent-foreground
  },
  textSecondary: {
    color: "#0f172a", // secondary-foreground
  },
  textGhost: {
    color: "#0f172a", // accent-foreground
  },
  textLink: {
    color: "#0f172a", // primary
    textDecorationLine: "underline",
  },
});

export { Button };
