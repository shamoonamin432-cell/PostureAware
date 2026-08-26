import * as React from "react";
import { TextInput, StyleSheet, TextInputProps, TextStyle } from "react-native";

interface InputProps extends TextInputProps {
  style?: TextStyle;
}

const Input = React.forwardRef<TextInput, InputProps>(
  ({ style, ...props }, ref) => {
    return (
      <TextInput
        style={[styles.input, style]}
        placeholderTextColor="#94a3b8" // muted-foreground
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

const styles = StyleSheet.create({
  input: {
    height: 40, // h-9 (36px) is a bit small for mobile, boosting to 40
    width: "100%",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#e2e8f0", // input border
    backgroundColor: "#ffffff", // background
    paddingHorizontal: 12, // px-3
    fontSize: 14, // text-base md:text-sm
    color: "#0f172a", // foreground
  },
});

export { Input };
