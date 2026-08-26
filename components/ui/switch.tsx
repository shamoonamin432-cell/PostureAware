import * as React from "react";
import { TouchableOpacity, Animated, StyleSheet, ViewStyle } from "react-native";

interface SwitchProps {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  style?: ViewStyle;
}

function Switch({
  checked = false,
  onCheckedChange,
  disabled = false,
  style,
}: SwitchProps) {
  const translateX = React.useRef(new Animated.Value(checked ? 18 : 2)).current;

  React.useEffect(() => {
    Animated.timing(translateX, {
      toValue: checked ? 18 : 2,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [checked]);

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => !disabled && onCheckedChange?.(!checked)}
      disabled={disabled}
      style={[
        styles.track,
        checked ? styles.trackChecked : styles.trackUnchecked,
        disabled && styles.disabled,
        style,
      ]}
      role="switch"
      aria-checked={checked}
    >
      <Animated.View
        style={[
          styles.thumb,
          { transform: [{ translateX }] },
        ]}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  track: {
    width: 40,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
  },
  trackChecked: {
    backgroundColor: "#0f172a", // primary
  },
  trackUnchecked: {
    backgroundColor: "#e2e8f0", // input
  },
  thumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#ffffff",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    elevation: 2,
  },
  disabled: {
    opacity: 0.5,
  },
});

export { Switch };
