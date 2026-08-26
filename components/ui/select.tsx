"use client";

import * as React from "react";
import { View, Text, TouchableOpacity, Modal, StyleSheet, TouchableWithoutFeedback, ScrollView } from "react-native";
import { Check, ChevronDown, ChevronUp } from "lucide-react-native";

interface SelectContextValue {
  value: string;
  onValueChange: (value: string) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const SelectContext = React.createContext<SelectContextValue>({
  value: "",
  onValueChange: () => {},
  open: false,
  onOpenChange: () => {},
});

const Select = ({ value, onValueChange, children }: any) => {
  const [open, setOpen] = React.useState(false);
  
  // Controlled or uncontrolled
  const [internalValue, setInternalValue] = React.useState("");
  const currentValue = value !== undefined ? value : internalValue;
  const handleValueChange = (val: string) => {
    setInternalValue(val);
    onValueChange?.(val);
  };

  return (
    <SelectContext.Provider
      value={{
        value: currentValue,
        onValueChange: handleValueChange,
        open,
        onOpenChange: setOpen,
      }}
    >
      <View>{children}</View>
    </SelectContext.Provider>
  );
};

const SelectGroup = ({ children }: { children: React.ReactNode }) => (
  <View>{children}</View>
);

const SelectValue = ({ placeholder, children }: any) => {
  const { value } = React.useContext(SelectContext);
  // Ideally we should map value to label, but for now just show value or children if provided
  return (
    <Text style={styles.value}>
      {children || value || placeholder}
    </Text>
  );
};

const SelectTrigger = ({ children, style }: any) => {
  const { onOpenChange } = React.useContext(SelectContext);
  return (
    <TouchableOpacity
      style={[styles.trigger, style]}
      onPress={() => onOpenChange(true)}
    >
      {children}
      <ChevronDown size={16} color="#64748B" />
    </TouchableOpacity>
  );
};

const SelectContent = ({ children, style }: any) => {
  const { open, onOpenChange } = React.useContext(SelectContext);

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
              <ScrollView style={styles.scroll}>
                {children}
              </ScrollView>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const SelectLabel = ({ children, style }: any) => (
  <Text style={[styles.label, style]}>{children}</Text>
);

const SelectItem = ({ children, value, style }: any) => {
  const { value: selectedValue, onValueChange, onOpenChange } = React.useContext(SelectContext);
  const isSelected = selectedValue === value;

  return (
    <TouchableOpacity
      style={[styles.item, style]}
      onPress={() => {
        onValueChange(value);
        onOpenChange(false);
      }}
    >
      <Text style={[styles.itemText, isSelected && styles.selectedItemText]}>
        {children}
      </Text>
      {isSelected && <Check size={16} color="#000" />}
    </TouchableOpacity>
  );
};

const SelectSeparator = ({ style }: any) => (
  <View style={[styles.separator, style]} />
);

const SelectScrollUpButton = () => null;
const SelectScrollDownButton = () => null;

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 6,
    backgroundColor: 'white',
  },
  value: {
    fontSize: 14,
    color: '#0f172a',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  content: {
    backgroundColor: 'white',
    borderRadius: 8,
    maxHeight: '80%',
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  scroll: {
    padding: 4,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 10,
    borderRadius: 4,
  },
  itemText: {
    fontSize: 14,
    color: '#0f172a',
  },
  selectedItemText: {
    fontWeight: '600',
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
    padding: 8,
  },
  separator: {
    height: 1,
    backgroundColor: '#e2e8f0',
    marginVertical: 4,
  },
});

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
};
