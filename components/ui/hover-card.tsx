"use client";

import * as React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  TouchableWithoutFeedback,
  ViewStyle,
} from "react-native";

interface HoverCardContextValue {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const HoverCardContext = React.createContext<HoverCardContextValue>({
  open: false,
  onOpenChange: () => {},
});

interface HoverCardProps {
  children: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  defaultOpen?: boolean;
}

function HoverCard({
  children,
  open: controlledOpen,
  onOpenChange: setControlledOpen,
  defaultOpen = false,
}: HoverCardProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  
  const open = controlledOpen !== undefined ? controlledOpen : uncontrolledOpen;
  const onOpenChange = setControlledOpen || setUncontrolledOpen;

  return (
    <HoverCardContext.Provider value={{ open, onOpenChange }}>
      <View>{children}</View>
    </HoverCardContext.Provider>
  );
}

interface HoverCardTriggerProps {
  children: React.ReactNode;
  asChild?: boolean;
  style?: ViewStyle;
}

function HoverCardTrigger({ children, asChild, style }: HoverCardTriggerProps) {
  const { onOpenChange } = React.useContext(HoverCardContext);

  return (
    <TouchableOpacity
      onPress={() => onOpenChange(true)}
      style={style}
      activeOpacity={0.7}
    >
      {children}
    </TouchableOpacity>
  );
}

interface HoverCardContentProps {
  children: React.ReactNode;
  align?: "center" | "start" | "end";
  sideOffset?: number;
  className?: string; // Kept for compatibility
  style?: ViewStyle;
}

function HoverCardContent({
  children,
  align = "center",
  sideOffset = 4,
  style,
}: HoverCardContentProps) {
  const { open, onOpenChange } = React.useContext(HoverCardContext);

  if (!open) return null;

  return (
    <Modal
      transparent
      visible={open}
      animationType="fade"
      onRequestClose={() => onOpenChange(false)}
    >
      <TouchableWithoutFeedback onPress={() => onOpenChange(false)}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={[styles.content, style]}>
              {children}
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.2)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  content: {
    backgroundColor: "white",
    borderRadius: 8,
    padding: 16,
    width: 256, // w-64
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
});

export { HoverCard, HoverCardTrigger, HoverCardContent };
