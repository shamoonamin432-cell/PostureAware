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
import { ChevronDown } from "lucide-react-native";

interface NavigationMenuContextValue {
  value: string | null;
  onValueChange: (value: string | null) => void;
}

const NavigationMenuContext = React.createContext<NavigationMenuContextValue>({
  value: null,
  onValueChange: () => {},
});

interface NavigationMenuProps {
  children: React.ReactNode;
  value?: string | null;
  onValueChange?: (value: string | null) => void;
  defaultValue?: string | null;
  style?: ViewStyle;
  viewport?: boolean;
}

function NavigationMenu({
  children,
  value: controlledValue,
  onValueChange: setControlledValue,
  defaultValue = null,
  style,
  viewport,
}: NavigationMenuProps) {
  const [uncontrolledValue, setUncontrolledValue] = React.useState<string | null>(defaultValue);
  
  const value = controlledValue !== undefined ? controlledValue : uncontrolledValue;
  const onValueChange = setControlledValue || setUncontrolledValue;

  return (
    <NavigationMenuContext.Provider value={{ value, onValueChange }}>
      <View style={[styles.menu, style]}>
        {children}
      </View>
    </NavigationMenuContext.Provider>
  );
}

function NavigationMenuList({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[styles.list, style]}>{children}</View>;
}

interface NavigationMenuItemContextValue {
  value: string;
}

const NavigationMenuItemContext = React.createContext<NavigationMenuItemContextValue>({
  value: "",
});

function NavigationMenuItem({ children, value, style }: { children: React.ReactNode; value?: string; style?: ViewStyle }) {
  // If value is not provided, we might need to generate one or assume it's not a trigger-content pair
  // But usually NavigationMenuItem wraps Trigger and Content.
  // We'll require a value for items that have content, or use a random one.
  const itemValue = value || React.useId();

  return (
    <NavigationMenuItemContext.Provider value={{ value: itemValue }}>
      <View style={[styles.item, style]}>{children}</View>
    </NavigationMenuItemContext.Provider>
  );
}

function NavigationMenuTrigger({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  const { value: itemValue } = React.useContext(NavigationMenuItemContext);
  const { value: activeValue, onValueChange } = React.useContext(NavigationMenuContext);
  
  const isActive = activeValue === itemValue;

  return (
    <TouchableOpacity
      onPress={() => onValueChange(isActive ? null : itemValue)}
      style={[
        styles.trigger,
        isActive && styles.triggerActive,
        style,
      ]}
    >
      <Text style={styles.triggerText}>{children}</Text>
      <ChevronDown
        size={12}
        color={isActive ? "#000" : "#64748B"}
        style={{ marginLeft: 4, transform: [{ rotate: isActive ? "180deg" : "0deg" }] }}
      />
    </TouchableOpacity>
  );
}

function NavigationMenuContent({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  const { value: itemValue } = React.useContext(NavigationMenuItemContext);
  const { value: activeValue, onValueChange } = React.useContext(NavigationMenuContext);
  
  const isOpen = activeValue === itemValue;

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

function NavigationMenuLink({ children, style, onPress }: { children: React.ReactNode; style?: ViewStyle; onPress?: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} style={[styles.link, style]}>
      {children}
    </TouchableOpacity>
  );
}

// Viewport is handled by Modal in this simplified RN implementation
function NavigationMenuViewport() {
  return null;
}

function NavigationMenuIndicator() {
  return null;
}

const styles = StyleSheet.create({
  menu: {
    zIndex: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  list: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  item: {
    position: "relative",
  },
  trigger: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 4,
    backgroundColor: "transparent",
  },
  triggerActive: {
    backgroundColor: "#f1f5f9", // accent
  },
  triggerText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#0f172a",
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
    padding: 16,
    width: "100%",
    maxWidth: 500,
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
  link: {
    padding: 8,
    borderRadius: 4,
  },
});

export {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuContent,
  NavigationMenuTrigger,
  NavigationMenuLink,
  NavigationMenuIndicator,
  NavigationMenuViewport,
};
