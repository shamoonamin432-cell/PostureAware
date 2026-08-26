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
import { Check, ChevronRight, Circle } from "lucide-react-native";

interface ContextMenuContextValue {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ContextMenuContext = React.createContext<ContextMenuContextValue>({
  open: false,
  onOpenChange: () => {},
});

interface ContextMenuProps {
  children: React.ReactNode;
}

function ContextMenu({ children }: ContextMenuProps) {
  const [open, setOpen] = React.useState(false);

  return (
    <ContextMenuContext.Provider value={{ open, onOpenChange: setOpen }}>
      <View>{children}</View>
    </ContextMenuContext.Provider>
  );
}

interface ContextMenuTriggerProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

function ContextMenuTrigger({ children, style }: ContextMenuTriggerProps) {
  const { onOpenChange } = React.useContext(ContextMenuContext);

  return (
    <TouchableOpacity
      onLongPress={() => onOpenChange(true)}
      style={style}
      activeOpacity={0.7}
      delayLongPress={500}
    >
      {children}
    </TouchableOpacity>
  );
}

interface ContextMenuContentProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

function ContextMenuContent({ children, style }: ContextMenuContentProps) {
  const { open, onOpenChange } = React.useContext(ContextMenuContext);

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

interface ContextMenuItemProps {
  children: React.ReactNode;
  onSelect?: () => void;
  disabled?: boolean;
  inset?: boolean;
  style?: ViewStyle;
}

function ContextMenuItem({
  children,
  onSelect,
  disabled,
  inset,
  style,
}: ContextMenuItemProps) {
  const { onOpenChange } = React.useContext(ContextMenuContext);

  return (
    <TouchableOpacity
      onPress={() => {
        if (disabled) return;
        onSelect?.();
        onOpenChange(false);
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

function ContextMenuCheckboxItem({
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
  const { onOpenChange } = React.useContext(ContextMenuContext);

  return (
    <TouchableOpacity
      onPress={() => {
        if (disabled) return;
        onCheckedChange?.(!checked);
        onOpenChange(false);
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

function ContextMenuRadioItem({
  children,
  value,
  style,
}: {
  children: React.ReactNode;
  value: string;
  style?: ViewStyle;
}) {
  const { onOpenChange } = React.useContext(ContextMenuContext);
  // Radio functionality would require a RadioGroup context, but for now we just render it.
  // Assuming parent handles selection logic if controlled.
  
  return (
    <TouchableOpacity
      onPress={() => {
        onOpenChange(false);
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

function ContextMenuLabel({ children, inset, style }: { children: React.ReactNode; inset?: boolean; style?: ViewStyle }) {
  return (
    <Text style={[styles.label, inset && styles.itemInset, style]}>
      {children}
    </Text>
  );
}

function ContextMenuSeparator({ style }: { style?: ViewStyle }) {
  return <View style={[styles.separator, style]} />;
}

function ContextMenuShortcut({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <Text style={[styles.shortcut, style]}>{children}</Text>;
}

function ContextMenuGroup({ children }: { children: React.ReactNode }) {
  return <View>{children}</View>;
}

function ContextMenuSub({ children }: { children: React.ReactNode }) {
  return <View>{children}</View>;
}

function ContextMenuSubTrigger({ children, inset, style }: { children: React.ReactNode; inset?: boolean; style?: ViewStyle }) {
  return (
    <TouchableOpacity style={[styles.item, inset && styles.itemInset, style]}>
      <Text style={styles.itemText}>{children}</Text>
      <ChevronRight size={14} color="#64748B" style={{ marginLeft: "auto" }} />
    </TouchableOpacity>
  );
}

function ContextMenuSubContent({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={style}>{children}</View>; // Simplified
}

function ContextMenuRadioGroup({ children }: { children: React.ReactNode }) {
  return <View>{children}</View>;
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
    padding: 4,
    minWidth: 128, // min-w-[8rem]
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
    color: "#0f172a", // foreground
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
    backgroundColor: "#e2e8f0", // border
    marginVertical: 4,
  },
  shortcut: {
    marginLeft: "auto",
    fontSize: 10,
    color: "#64748B", // muted-foreground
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
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuCheckboxItem,
  ContextMenuRadioItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuGroup,
  ContextMenuPortal,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuRadioGroup,
};

// Portal stub
function ContextMenuPortal({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
