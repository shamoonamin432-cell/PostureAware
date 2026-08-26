"use client";

import * as React from "react";
import { View, Text, Modal, TouchableOpacity, StyleSheet, TouchableWithoutFeedback } from "react-native";

interface TooltipContextValue {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const TooltipContext = React.createContext<TooltipContextValue>({
  open: false,
  onOpenChange: () => {},
});

const TooltipProvider = ({ children, delayDuration }: { children: React.ReactNode, delayDuration?: number }) => {
  return <>{children}</>;
};

const Tooltip = ({
  children,
  ...props
}: {
  children: React.ReactNode;
}) => {
  const [open, setOpen] = React.useState(false);

  return (
    <TooltipContext.Provider value={{ open, onOpenChange: setOpen }}>
      <View>{children}</View>
    </TooltipContext.Provider>
  );
};

const TooltipTrigger = ({
  asChild,
  children,
  style,
  ...props
}: {
  asChild?: boolean;
  children: React.ReactNode;
  style?: any;
}) => {
  const { onOpenChange } = React.useContext(TooltipContext);

  return (
    <TouchableOpacity
      style={style}
      onLongPress={() => onOpenChange(true)}
      onPressOut={() => onOpenChange(false)}
      {...props}
    >
      {children}
    </TouchableOpacity>
  );
};

const TooltipContent = ({
  children,
  style,
  sideOffset = 4,
  ...props
}: {
  children: React.ReactNode;
  style?: any;
  sideOffset?: number;
}) => {
  const { open } = React.useContext(TooltipContext);

  if (!open) return null;

  return (
    <View style={[styles.content, style]} {...props}>
      <Text style={styles.text}>{children}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  content: {
    position: 'absolute',
    backgroundColor: '#0f172a',
    padding: 8,
    borderRadius: 4,
    zIndex: 1000,
    // Positioning logic would be complex here without a library like floating-ui
    // For now, we'll just center it or place it near
    top: -40,
    alignSelf: 'center',
  },
  text: {
    color: 'white',
    fontSize: 12,
  },
});

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider };
