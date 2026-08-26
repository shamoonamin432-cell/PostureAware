import * as React from "react";
import { View, Text, StyleSheet, ViewStyle, TextStyle } from "react-native";

interface CardProps {
  style?: ViewStyle;
  children: React.ReactNode;
}

function Card({ style, children }: CardProps) {
  return <View style={[styles.card, style]}>{children}</View>;
}

interface CardHeaderProps {
  style?: ViewStyle;
  children: React.ReactNode;
}

function CardHeader({ style, children }: CardHeaderProps) {
  return <View style={[styles.header, style]}>{children}</View>;
}

interface CardTitleProps {
  style?: TextStyle;
  children: React.ReactNode;
}

function CardTitle({ style, children }: CardTitleProps) {
  return <Text style={[styles.title, style]}>{children}</Text>;
}

interface CardDescriptionProps {
  style?: TextStyle;
  children: React.ReactNode;
}

function CardDescription({ style, children }: CardDescriptionProps) {
  return <Text style={[styles.description, style]}>{children}</Text>;
}

interface CardActionProps {
  style?: ViewStyle;
  children: React.ReactNode;
}

function CardAction({ style, children }: CardActionProps) {
  return <View style={[styles.action, style]}>{children}</View>;
}

interface CardContentProps {
  style?: ViewStyle;
  children: React.ReactNode;
}

function CardContent({ style, children }: CardContentProps) {
  return <View style={[styles.content, style]}>{children}</View>;
}

interface CardFooterProps {
  style?: ViewStyle;
  children: React.ReactNode;
}

function CardFooter({ style, children }: CardFooterProps) {
  return <View style={[styles.footer, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#ffffff", // bg-card
    borderRadius: 12, // rounded-xl
    borderWidth: 1,
    borderColor: "#e2e8f0", // border
    // shadowColor: "#000",
    // shadowOffset: { width: 0, height: 1 },
    // shadowOpacity: 0.1,
    // shadowRadius: 2,
    // elevation: 2,
  },
  header: {
    padding: 24, // p-6
    paddingBottom: 0, // default usually has padding but we can adjust
  },
  title: {
    fontSize: 24, // text-2xl (approx) or inherited
    fontWeight: "600",
    color: "#0f172a", // card-foreground
    lineHeight: 24, // leading-none
  },
  description: {
    fontSize: 14, // text-sm
    color: "#64748b", // text-muted-foreground
    marginTop: 6,
  },
  action: {
    // Positioning logic might need adjustment based on usage
  },
  content: {
    padding: 24, // p-6
    paddingTop: 24,
  },
  footer: {
    padding: 24, // p-6
    paddingTop: 0,
    flexDirection: "row",
    alignItems: "center",
  },
});

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
};
