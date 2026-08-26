import * as React from "react";
import { TextInput, StyleSheet, TextInputProps, TextStyle } from "react-native";

interface TextareaProps extends TextInputProps {
  style?: TextStyle;
}

const Textarea = React.forwardRef<TextInput, TextareaProps>(
  ({ style, ...props }, ref) => {
    return (
      <TextInput
        style={[styles.textarea, style]}
        multiline
        textAlignVertical="top"
        placeholderTextColor="#94a3b8" // muted-foreground
        ref={ref}
        {...props}
      />
    );
  }
);
Textarea.displayName = "Textarea";

const styles = StyleSheet.create({
  textarea: {
    minHeight: 80, // min-h-[80px]
    width: "100%",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#e2e8f0", // input
    backgroundColor: "#ffffff", // background
    paddingHorizontal: 12, // px-3
    paddingVertical: 8, // py-2
    fontSize: 14, // text-base md:text-sm
    color: "#0f172a", // foreground
  },
});

export { Textarea };
