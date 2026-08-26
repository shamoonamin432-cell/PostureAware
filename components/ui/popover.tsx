"use client";

import * as React from "react";
import { View, Modal, TouchableOpacity, TouchableWithoutFeedback, StyleSheet } from "react-native";

interface PopoverContextValue {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const PopoverContext = React.createContext<PopoverContextValue>({
  open: false,
  onOpenChange: () => {},
});

const Popover = ({ children }: { children: React.ReactNode }) => {
  const [open, setOpen] = React.useState(false);

  return (
    <PopoverContext.Provider value={{ open, onOpenChange: setOpen }}>
      <View>{children}</View>
    </PopoverContext.Provider>
  );
};

const PopoverTrigger = ({ children, asChild, ...props }: any) => {
  const { onOpenChange } = React.useContext(PopoverContext);
  
  return (
    <TouchableOpacity onPress={() => onOpenChange(true)} {...props}>
      {children}
    </TouchableOpacity>
  );
};

const PopoverContent = ({ children, style, align = "center", sideOffset = 4 }: any) => {
  const { open, onOpenChange } = React.useContext(PopoverContext);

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
};

const PopoverAnchor = ({ children }: { children: React.ReactNode }) => <View>{children}</View>;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.2)',
    justifyContent: 'center',
    padding: 20,
  },
  content: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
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

export { Popover, PopoverTrigger, PopoverContent, PopoverAnchor };
