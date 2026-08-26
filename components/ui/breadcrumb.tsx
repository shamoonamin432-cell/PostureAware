import * as React from "react";
import { View, Text, TouchableOpacity, StyleSheet, ViewStyle, TextStyle } from "react-native";
import { ChevronRight, MoreHorizontal } from "lucide-react-native";

interface BreadcrumbProps {
  style?: ViewStyle;
  children: React.ReactNode;
}

function Breadcrumb({ style, children }: BreadcrumbProps) {
  return (
    <View role="navigation" aria-label="breadcrumb" style={style}>
      {children}
    </View>
  );
}

interface BreadcrumbListProps {
  style?: ViewStyle;
  children: React.ReactNode;
}

function BreadcrumbList({ style, children }: BreadcrumbListProps) {
  return <View style={[styles.list, style]}>{children}</View>;
}

interface BreadcrumbItemProps {
  style?: ViewStyle;
  children: React.ReactNode;
}

function BreadcrumbItem({ style, children }: BreadcrumbItemProps) {
  return <View style={[styles.item, style]}>{children}</View>;
}

interface BreadcrumbLinkProps {
  style?: ViewStyle;
  textStyle?: TextStyle;
  onPress?: () => void;
  children: React.ReactNode;
}

function BreadcrumbLink({ style, textStyle, onPress, children }: BreadcrumbLinkProps) {
  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} style={style}>
        <Text style={[styles.link, textStyle]}>{children}</Text>
      </TouchableOpacity>
    );
  }
  return <Text style={[styles.link, textStyle, style]}>{children}</Text>;
}

interface BreadcrumbPageProps {
  style?: TextStyle;
  children: React.ReactNode;
}

function BreadcrumbPage({ style, children }: BreadcrumbPageProps) {
  return (
    <Text
      role="link"
      aria-disabled="true"
      aria-current="page"
      style={[styles.page, style]}
    >
      {children}
    </Text>
  );
}

interface BreadcrumbSeparatorProps {
  style?: ViewStyle;
  children?: React.ReactNode;
}

function BreadcrumbSeparator({ style, children }: BreadcrumbSeparatorProps) {
  return (
    <View role="presentation" style={[styles.separator, style]}>
      {children ?? <ChevronRight size={16} color="#94a3b8" />}
    </View>
  );
}

interface BreadcrumbEllipsisProps {
  style?: ViewStyle;
}

function BreadcrumbEllipsis({ style }: BreadcrumbEllipsisProps) {
  return (
    <View role="presentation" style={[styles.ellipsis, style]}>
      <MoreHorizontal size={16} color="#94a3b8" />
      <Text style={styles.srOnly}>More</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 6,
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  link: {
    color: "#64748b", // muted-foreground
    fontSize: 14,
  },
  page: {
    color: "#0f172a", // foreground
    fontSize: 14,
    fontWeight: "normal",
  },
  separator: {
    // alignSelf: "center",
  },
  ellipsis: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  srOnly: {
    position: "absolute",
    width: 1,
    height: 1,
    opacity: 0,
  },
});

export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
};

export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
};
