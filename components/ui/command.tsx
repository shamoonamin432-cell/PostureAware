"use client";

import * as React from "react";
import { View, TextInput, Text, TouchableOpacity, ScrollView, Modal, StyleSheet } from "react-native";
import { Search } from "lucide-react-native";
import { Dialog, DialogContent } from "./dialog";

interface CommandContextValue {
  search: string;
  setSearch: (search: string) => void;
}

const CommandContext = React.createContext<CommandContextValue>({
  search: "",
  setSearch: () => {},
});

interface CommandProps {
  children: React.ReactNode;
  style?: any;
}

const Command = ({ children, style }: CommandProps) => {
  const [search, setSearch] = React.useState("");
  
  return (
    <CommandContext.Provider value={{ search, setSearch }}>
      <View style={[styles.command, style]}>
        {children}
      </View>
    </CommandContext.Provider>
  );
};

interface CommandDialogProps extends CommandProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const CommandDialog = ({
  children,
  open,
  onOpenChange,
  ...props
}: CommandDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent style={styles.dialogContent}>
        <Command {...props}>{children}</Command>
      </DialogContent>
    </Dialog>
  );
};

const CommandInput = ({
  style,
  ...props
}: React.ComponentProps<typeof TextInput>) => {
  const { search, setSearch } = React.useContext(CommandContext);

  return (
    <View style={styles.inputWrapper}>
      <Search size={16} color="#64748B" style={styles.searchIcon} />
      <TextInput
        style={[styles.input, style]}
        value={search}
        onChangeText={setSearch}
        placeholderTextColor="#64748B"
        {...props}
      />
    </View>
  );
};

const CommandList = ({ children, style }: { children: React.ReactNode; style?: any }) => {
  return (
    <ScrollView style={[styles.list, style]} contentContainerStyle={styles.listContent}>
      {children}
    </ScrollView>
  );
};

const CommandEmpty = ({ children, style }: { children: React.ReactNode; style?: any }) => {
  return (
    <View style={[styles.empty, style]}>
      <Text style={styles.emptyText}>{children}</Text>
    </View>
  );
};

const CommandGroup = ({
  heading,
  children,
  style,
}: {
  heading?: React.ReactNode;
  children: React.ReactNode;
  style?: any;
}) => {
  return (
    <View style={[styles.group, style]}>
      {heading && <Text style={styles.groupHeading}>{heading}</Text>}
      {children}
    </View>
  );
};

const CommandSeparator = ({ style }: { style?: any }) => {
  return <View style={[styles.separator, style]} />;
};

const CommandItem = ({
  children,
  onSelect,
  style,
}: {
  children: React.ReactNode;
  onSelect?: () => void;
  style?: any;
}) => {
  return (
    <TouchableOpacity style={[styles.item, style]} onPress={onSelect}>
      {children}
    </TouchableOpacity>
  );
};

const CommandShortcut = ({ children, style }: { children: React.ReactNode; style?: any }) => {
  return <Text style={[styles.shortcut, style]}>{children}</Text>;
};

const styles = StyleSheet.create({
  command: {
    flex: 1,
    backgroundColor: "white",
    borderRadius: 8,
    overflow: "hidden",
  },
  dialogContent: {
    padding: 0,
    overflow: "hidden",
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    height: 48,
    fontSize: 14,
    color: "#0f172a",
  },
  list: {
    maxHeight: 300,
  },
  listContent: {
    padding: 4,
  },
  empty: {
    padding: 24,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 14,
    color: "#64748b",
  },
  group: {
    marginBottom: 8,
  },
  groupHeading: {
    fontSize: 12,
    fontWeight: "500",
    color: "#64748b",
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  separator: {
    height: 1,
    backgroundColor: "#e2e8f0",
    marginVertical: 4,
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderRadius: 4,
  },
  shortcut: {
    marginLeft: "auto",
    fontSize: 12,
    color: "#64748b",
  },
});

export {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandSeparator,
};
