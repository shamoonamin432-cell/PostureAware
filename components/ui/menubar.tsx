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
  ScrollView,
} from "react-native";
import { Check, ChevronRight, Circle } from "lucide-react-native";

interface MenubarContextValue {
  value: string | null;
  onValueChange: (value: string | null) => void;
}

const MenubarContext = React.createContext<MenubarContextValue>({
  value: null,
  onValueChange: () => {},
});

interface MenubarProps {
  value?: string | null;
  onValueChange?: (value: string | null) => void;
  defaultValue?: string | null;
  children: React.ReactNode;
  style?: ViewStyle;
}

function Menubar({
  value: controlledValue,
  onValueChange: setControlledValue,
  defaultValue = null,
  children,
  style,
}: MenubarProps) {
  const [uncontrolledValue, setUncontrolledValue] = React.useState<string | null>(defaultValue);
  
  const value = controlledValue !== undefined ? controlledValue : uncontrolledValue;
  const onValueChange = setControlledValue || setUncontrolledValue;

  return (
    <MenubarContext.Provider value={{ value, onValueChange }}>
      <View style={[styles.menubar, style]}>{children}</View>
    </MenubarContext.Provider>
  );
}

interface MenubarMenuContextValue {
  value: string;
}

const MenubarMenuContext = React.createContext<MenubarMenuContextValue>({
  value: "",
});

interface MenubarMenuProps {
  value: string; // Unique identifier for the menu
  children: React.ReactNode;
}

function MenubarMenu({ value, children }: MenubarMenuProps) {
  return (
    <MenubarMenuContext.Provider value={{ value }}>
      <View>{children}</View>
    </MenubarMenuContext.Provider>
  );
}

interface MenubarTriggerProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

function MenubarTrigger({ children, style }: MenubarTriggerProps) {
  const { value: menuValue } = React.useContext(MenubarMenuContext);
  const { value: activeValue, onValueChange } = React.useContext(MenubarContext);
  
  const isActive = activeValue === menuValue;

  return (
    <TouchableOpacity
      onPress={() => onValueChange(isActive ? null : menuValue)}
      style={[
        styles.trigger,
        isActive && styles.triggerActive,
        style,
      ]}
    >
      {children}
    </TouchableOpacity>
  );
}

interface MenubarContentProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

function MenubarContent({ children, style }: MenubarContentProps) {
  const { value: menuValue } = React.useContext(MenubarMenuContext);
  const { value: activeValue, onValueChange } = React.useContext(MenubarContext);
  
  const isOpen = activeValue === menuValue;

  if (!isOpen) return null;

  return (
    <Modal
      transparent
      visible={isOpen}
      animationType="fade"
      onRequestClose={() => onValueChange(null)}
    >
      <TouchableWithoutFeedback onPress={() => onValueChange(null)}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={[styles.content, style]}>
              <ScrollView>
                {children}
              </ScrollView>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

function MenubarItem({
  children,
  onSelect,
  disabled,
  inset,
  style,
}: {
  children: React.ReactNode;
  onSelect?: () => void;
  disabled?: boolean;
  inset?: boolean;
  style?: ViewStyle;
}) {
  const { onValueChange } = React.useContext(MenubarContext);

  return (
    <TouchableOpacity
      onPress={() => {
        if (disabled) return;
        onSelect?.();
        onValueChange(null);
      }}
      disabled={disabled}
      style={[
        styles.item,
        inset && styles.itemInset,
        disabled && styles.itemDisabled,
        style,
      ]}
    >
      {children}
    </TouchableOpacity>
  );
}

function MenubarCheckboxItem({
  children,
  checked,
  onCheckedChange,
  disabled,
  style,
}: {
  children: React.ReactNode;
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  style?: ViewStyle;
}) {
  const { onValueChange } = React.useContext(MenubarContext);

  return (
    <TouchableOpacity
      onPress={() => {
        if (disabled) return;
        onCheckedChange?.(!checked);
        onValueChange(null);
      }}
      disabled={disabled}
      style={[styles.item, styles.itemInset, disabled && styles.itemDisabled, style]}
    >
      <View style={styles.indicator}>
        {checked && <Check size={14} color="#000" />}
      </View>
      <Text style={styles.itemText}>{children}</Text>
    </TouchableOpacity>
  );
}

function MenubarRadioItem({
  children,
  value,
  style,
}: {
  children: React.ReactNode;
  value: string;
  style?: ViewStyle;
}) {
  const { onValueChange } = React.useContext(MenubarContext);
  
  return (
    <TouchableOpacity
      onPress={() => {
        onValueChange(null);
      }}
      style={[styles.item, styles.itemInset, style]}
    >
      <View style={styles.indicator}>
        <Circle size={8} color="#000" fill="#000" />
      </View>
      <Text style={styles.itemText}>{children}</Text>
    </TouchableOpacity>
  );
}

function MenubarLabel({ children, inset, style }: { children: React.ReactNode; inset?: boolean; style?: ViewStyle }) {
  return (
    <Text style={[styles.label, inset && styles.itemInset, style]}>
      {children}
    </Text>
  );
}

function MenubarSeparator({ style }: { style?: ViewStyle }) {
  return <View style={[styles.separator, style]} />;
}

function MenubarShortcut({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <Text style={[styles.shortcut, style]}>{children}</Text>;
}

function MenubarGroup({ children }: { children: React.ReactNode }) {
  return <View>{children}</View>;
}

function MenubarPortal({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

function MenubarSub({ children }: { children: React.ReactNode }) {
  return <View>{children}</View>;
}

function MenubarSubContent({ children }: { children: React.ReactNode }) {
  return <View>{children}</View>;
}

function MenubarSubTrigger({ children, inset, style }: { children: React.ReactNode; inset?: boolean; style?: ViewStyle }) {
  return (
    <TouchableOpacity style={[styles.item, inset && styles.itemInset, style]}>
      <Text style={styles.itemText}>{children}</Text>
      <ChevronRight size={14} color="#64748B" style={{ marginLeft: "auto" }} />
    </TouchableOpacity>
  );
}

function MenubarRadioGroup({ children }: { children: React.ReactNode }) {
  return <View>{children}</View>;
}

const styles = StyleSheet.create({
  menubar: {
    flexDirection: "row",
    height: 40,
    alignItems: "center",
    gap: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    padding: 4,
    backgroundColor: "white",
  },
  trigger: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  triggerActive: {
    backgroundColor: "#f1f5f9", // accent
  },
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
    padding: 4,
    minWidth: 192, // min-w-[12rem]
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    maxHeight: 400,
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  itemInset: {
    paddingLeft: 32,
  },
  itemDisabled: {
    opacity: 0.5,
  },
  itemText: {
    fontSize: 14,
    color: "#0f172a",
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    color: "#0f172a",
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  separator: {
    height: 1,
    backgroundColor: "#e2e8f0",
    marginVertical: 4,
  },
  shortcut: {
    marginLeft: "auto",
    fontSize: 10,
    color: "#64748B",
    letterSpacing: 1,
  },
  indicator: {
    position: "absolute",
    left: 8,
    justifyContent: "center",
    alignItems: "center",
    width: 16,
    height: 16,
  },
});

export {
  Menubar,
  MenubarMenu,
  MenubarTrigger,
  MenubarContent,
  MenubarItem,
  MenubarSeparator,
  MenubarLabel,
  MenubarCheckboxItem,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarPortal,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarGroup,
  MenubarSub,
  MenubarShortcut,
};
