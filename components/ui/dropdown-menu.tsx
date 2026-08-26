"use client";

import * as React from "react";
import { View, Text, TouchableOpacity, Modal, StyleSheet, TouchableWithoutFeedback } from "react-native";
import { Check, ChevronRight, Circle } from "lucide-react-native";

interface DropdownMenuContextValue {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const DropdownMenuContext = React.createContext<DropdownMenuContextValue>({
  open: false,
  onOpenChange: () => {},
});

const DropdownMenu = ({ children }: { children: React.ReactNode }) => {
  const [open, setOpen] = React.useState(false);

  return (
    <DropdownMenuContext.Provider value={{ open, onOpenChange: setOpen }}>
      <View>{children}</View>
    </DropdownMenuContext.Provider>
  );
};

const DropdownMenuTrigger = ({ children, asChild, ...props }: any) => {
  const { onOpenChange } = React.useContext(DropdownMenuContext);
  
  // If asChild is true, we assume the child is a TouchableOpacity or similar
  // But to be safe in RN without cloning, we wrap it.
  // Ideally we should clone element if asChild, but wrapping is safer for now.
  
  return (
    <TouchableOpacity onPress={() => onOpenChange(true)} {...props}>
      {children}
    </TouchableOpacity>
  );
};

const DropdownMenuContent = ({ children, style }: { children: React.ReactNode; style?: any }) => {
  const { open, onOpenChange } = React.useContext(DropdownMenuContext);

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

const DropdownMenuItem = ({ children, onSelect, style, disabled }: any) => {
  const { onOpenChange } = React.useContext(DropdownMenuContext);

  return (
    <TouchableOpacity
      style={[styles.item, disabled && styles.disabled, style]}
      onPress={() => {
        if (disabled) return;
        onSelect?.();
        onOpenChange(false);
      }}
      disabled={disabled}
    >
      {children}
    </TouchableOpacity>
  );
};

const DropdownMenuLabel = ({ children, style }: { children: React.ReactNode; style?: any }) => (
  <Text style={[styles.label, style]}>{children}</Text>
);

const DropdownMenuSeparator = ({ style }: { style?: any }) => (
  <View style={[styles.separator, style]} />
);

const DropdownMenuGroup = ({ children }: { children: React.ReactNode }) => (
  <View>{children}</View>
);

const DropdownMenuShortcut = ({ children, style }: { children: React.ReactNode; style?: any }) => (
  <Text style={[styles.shortcut, style]}>{children}</Text>
);

// Simplified implementations for sub-menus and checkbox items for now
const DropdownMenuSub = ({ children }: { children: React.ReactNode }) => <View>{children}</View>;
const DropdownMenuSubTrigger = ({ children }: { children: React.ReactNode }) => <View>{children}</View>;
const DropdownMenuSubContent = ({ children }: { children: React.ReactNode }) => <View>{children}</View>;

const DropdownMenuCheckboxItem = ({ children, checked, onSelect }: any) => (
  <DropdownMenuItem onSelect={onSelect}>
    <View style={styles.checkboxRow}>
      <View style={styles.checkboxIcon}>
        {checked && <Check size={14} color="#000" />}
      </View>
      <Text>{children}</Text>
    </View>
  </DropdownMenuItem>
);

const DropdownMenuRadioGroup = ({ children }: { children: React.ReactNode }) => <View>{children}</View>;

const DropdownMenuRadioItem = ({ children, value, groupValue, onSelect }: any) => (
  <DropdownMenuItem onSelect={onSelect}>
    <View style={styles.checkboxRow}>
      <View style={styles.checkboxIcon}>
        {value === groupValue && <Circle size={10} color="#000" fill="#000" />}
      </View>
      <Text>{children}</Text>
    </View>
  </DropdownMenuItem>
);

const DropdownMenuPortal = ({ children }: { children: React.ReactNode }) => <>{children}</>;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  content: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 8,
    minWidth: 200,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  item: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 4,
  },
  label: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
  },
  separator: {
    height: 1,
    backgroundColor: '#e2e8f0',
    marginVertical: 4,
  },
  shortcut: {
    marginLeft: 'auto',
    fontSize: 12,
    color: '#64748b',
  },
  disabled: {
    opacity: 0.5,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkboxIcon: {
    width: 20,
    alignItems: 'center',
  },
});

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuGroup,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuRadioGroup,
};
