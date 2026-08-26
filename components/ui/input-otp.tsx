"use client";

import * as React from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  ViewStyle,
  TextStyle,
} from "react-native";
import { Minus } from "lucide-react-native";

interface InputOTPContextValue {
  value: string;
  focused: boolean;
  maxLength: number;
}

const InputOTPContext = React.createContext<InputOTPContextValue>({
  value: "",
  focused: false,
  maxLength: 6,
});

interface InputOTPProps {
  maxLength: number;
  value?: string;
  onChange?: (value: string) => void;
  defaultValue?: string;
  children: React.ReactNode;
  style?: ViewStyle;
}

function InputOTP({
  maxLength,
  value: controlledValue,
  onChange,
  defaultValue = "",
  children,
  style,
}: InputOTPProps) {
  const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue);
  const [focused, setFocused] = React.useState(false);
  
  const value = controlledValue !== undefined ? controlledValue : uncontrolledValue;
  const handleChange = (text: string) => {
    if (text.length > maxLength) return;
    if (onChange) onChange(text);
    if (controlledValue === undefined) setUncontrolledValue(text);
  };

  const inputRef = React.useRef<TextInput>(null);

  const handlePress = () => {
    inputRef.current?.focus();
  };

  return (
    <InputOTPContext.Provider value={{ value, focused, maxLength }}>
      <Pressable onPress={handlePress} style={[styles.container, style]}>
        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={handleChange}
          maxLength={maxLength}
          keyboardType="number-pad"
          style={styles.hiddenInput}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          caretHidden
        />
        {children}
      </Pressable>
    </InputOTPContext.Provider>
  );
}

function InputOTPGroup({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[styles.group, style]}>{children}</View>;
}

function InputOTPSlot({
  index,
  style,
}: {
  index: number;
  style?: ViewStyle;
}) {
  const { value, focused, maxLength } = React.useContext(InputOTPContext);
  const char = value[index] || "";
  const isActive = focused && index === value.length;
  // Or if full, last one is active? Usually active is where cursor is.
  // If value.length is 3, index 3 is active.
  
  return (
    <View
      style={[
        styles.slot,
        isActive && styles.slotActive,
        style,
      ]}
    >
      <Text style={styles.slotText}>{char}</Text>
      {isActive && <View style={styles.caret} />}
    </View>
  );
}

function InputOTPSeparator({ style }: { style?: ViewStyle }) {
  return (
    <View style={[styles.separator, style]}>
      <Minus size={16} color="#0f172a" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  hiddenInput: {
    position: "absolute",
    width: 1,
    height: 1,
    opacity: 0,
  },
  group: {
    flexDirection: "row",
    alignItems: "center",
  },
  slot: {
    width: 40,
    height: 40,
    borderWidth: 1,
    borderColor: "#e2e8f0", // input border
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "white", // input background
    marginHorizontal: 2,
    borderRadius: 4,
  },
  slotActive: {
    borderColor: "#0f172a", // ring/foreground
    borderWidth: 2,
  },
  slotText: {
    fontSize: 16,
    fontWeight: "500",
    color: "#0f172a",
  },
  caret: {
    position: "absolute",
    width: 2,
    height: 20,
    backgroundColor: "#0f172a",
    opacity: 0.5,
  },
  separator: {
    marginHorizontal: 4,
  },
});

export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator };
