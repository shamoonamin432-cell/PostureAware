import * as React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  LayoutAnimation,
  Platform,
  UIManager,
  ViewStyle,
  TextStyle,
} from "react-native";
import { ChevronDown } from "lucide-react-native";

if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

type AccordionType = "single" | "multiple";

interface AccordionContextValue {
  type: AccordionType;
  value: string | string[];
  onValueChange: (value: string) => void;
  collapsible?: boolean;
}

const AccordionContext = React.createContext<AccordionContextValue | undefined>(
  undefined
);

interface AccordionProps {
  type: AccordionType;
  value?: string | string[];
  defaultValue?: string | string[];
  onValueChange?: (value: any) => void;
  collapsible?: boolean;
  style?: ViewStyle;
  children: React.ReactNode;
}

function Accordion({
  type,
  value: valueProp,
  defaultValue,
  onValueChange,
  collapsible = false,
  style,
  children,
}: AccordionProps) {
  const [value, setValue] = React.useState<string | string[]>(
    valueProp || defaultValue || (type === "multiple" ? [] : "")
  );

  const handleValueChange = (itemValue: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    if (type === "single") {
      const newValue = value === itemValue ? (collapsible ? "" : value) : itemValue;
      setValue(newValue);
      if (onValueChange) onValueChange(newValue);
    } else {
      const currentValues = Array.isArray(value) ? value : [];
      const newValue = currentValues.includes(itemValue)
        ? currentValues.filter((v) => v !== itemValue)
        : [...currentValues, itemValue];
      setValue(newValue);
      if (onValueChange) onValueChange(newValue);
    }
  };

  return (
    <AccordionContext.Provider
      value={{
        type,
        value: valueProp !== undefined ? valueProp : value,
        onValueChange: handleValueChange,
        collapsible,
      }}
    >
      <View style={style}>{children}</View>
    </AccordionContext.Provider>
  );
}

interface AccordionItemProps {
  value: string;
  style?: ViewStyle;
  children: React.ReactNode;
}

function AccordionItem({ value, style, children }: AccordionItemProps) {
  return (
    <View style={[styles.item, style]}>
      {React.Children.map(children, (child) => {
        if (React.isValidElement(child)) {
          return React.cloneElement(child as any, { value });
        }
        return child;
      })}
    </View>
  );
}

interface AccordionTriggerProps {
  style?: ViewStyle;
  children: React.ReactNode;
  value?: string; // Injected by AccordionItem
}

function AccordionTrigger({ style, children, value }: AccordionTriggerProps) {
  const context = React.useContext(AccordionContext);
  if (!context) throw new Error("AccordionTrigger must be used within Accordion");

  const isOpen =
    context.type === "single"
      ? context.value === value
      : Array.isArray(context.value) && context.value.includes(value || "");

  return (
    <TouchableOpacity
      style={[styles.trigger, style]}
      onPress={() => value && context.onValueChange(value)}
      activeOpacity={0.7}
    >
      <View style={styles.triggerContent}>{children}</View>
      <ChevronDown
        size={16}
        color="#666"
        style={{
          transform: [{ rotate: isOpen ? "180deg" : "0deg" }],
        }}
      />
    </TouchableOpacity>
  );
}

interface AccordionContentProps {
  style?: ViewStyle;
  children: React.ReactNode;
  value?: string; // Injected by AccordionItem
}

function AccordionContent({ style, children, value }: AccordionContentProps) {
  const context = React.useContext(AccordionContext);
  if (!context) throw new Error("AccordionContent must be used within Accordion");

  const isOpen =
    context.type === "single"
      ? context.value === value
      : Array.isArray(context.value) && context.value.includes(value || "");

  if (!isOpen) return null;

  return (
    <View style={[styles.content, style]}>
      <View style={styles.contentInner}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  item: {
    borderBottomWidth: 1,
    borderBottomColor: "#e5e5e5",
  },
  trigger: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
  },
  triggerContent: {
    flex: 1,
  },
  content: {
    overflow: "hidden",
  },
  contentInner: {
    paddingBottom: 16,
    paddingTop: 0,
  },
});

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };

