import * as React from "react";
import { View, Text, StyleSheet, ViewStyle, TouchableOpacity } from "react-native";
import {
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
} from "lucide-react-native";
import { Button } from "./button";

interface PaginationProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

function Pagination({ children, style }: PaginationProps) {
  return (
    <View style={[styles.pagination, style]}>
      {children}
    </View>
  );
}

function PaginationContent({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return (
    <View style={[styles.content, style]}>
      {children}
    </View>
  );
}

function PaginationItem({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[styles.item, style]}>{children}</View>;
}

interface PaginationLinkProps {
  isActive?: boolean;
  size?: "default" | "sm" | "lg" | "icon";
  children?: React.ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  style?: ViewStyle;
}

function PaginationLink({
  isActive,
  size = "icon",
  children,
  onPress,
  disabled,
  style,
}: PaginationLinkProps) {
  return (
    <Button
      variant={isActive ? "outline" : "ghost"}
      size={size}
      onPress={onPress}
      disabled={disabled}
      style={style}
    >
      {children}
    </Button>
  );
}

function PaginationPrevious({
  style,
  onPress,
  ...props
}: React.ComponentProps<typeof PaginationLink>) {
  return (
    <PaginationLink
      size="default"
      style={[styles.previousNext, style]}
      onPress={onPress}
      {...props}
    >
      <View style={styles.row}>
        <ChevronLeft size={16} color="#0f172a" />
        <Text style={styles.text}>Previous</Text>
      </View>
    </PaginationLink>
  );
}

function PaginationNext({
  style,
  onPress,
  ...props
}: React.ComponentProps<typeof PaginationLink>) {
  return (
    <PaginationLink
      size="default"
      style={[styles.previousNext, style]}
      onPress={onPress}
      {...props}
    >
      <View style={styles.row}>
        <Text style={styles.text}>Next</Text>
        <ChevronRight size={16} color="#0f172a" />
      </View>
    </PaginationLink>
  );
}

function PaginationEllipsis({ style }: { style?: ViewStyle }) {
  return (
    <View style={[styles.ellipsis, style]}>
      <MoreHorizontal size={16} color="#0f172a" />
      <Text style={{ position: "absolute", opacity: 0 }}>More pages</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pagination: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  item: {
    // 
  },
  previousNext: {
    paddingHorizontal: 10,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  text: {
    fontSize: 14,
    color: "#0f172a",
    fontWeight: "500",
  },
  ellipsis: {
    width: 36, // size-9
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
});

export {
  Pagination,
  PaginationContent,
  PaginationLink,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
};
