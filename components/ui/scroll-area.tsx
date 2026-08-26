import * as React from "react";
import { ScrollView, StyleSheet, View, ScrollViewProps } from "react-native";

interface ScrollAreaProps extends ScrollViewProps {
  className?: string; // Kept for compatibility, though not used in RN styles directly
  children: React.ReactNode;
}

const ScrollArea = React.forwardRef<ScrollView, ScrollAreaProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <ScrollView
        ref={ref}
        style={[styles.scrollArea, props.style]}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={true}
        showsHorizontalScrollIndicator={false}
        {...props}
      >
        {children}
      </ScrollView>
    );
  }
);
ScrollArea.displayName = "ScrollArea";

const ScrollBar = () => {
  return null; // Native ScrollView handles scrollbars
};

const styles = StyleSheet.create({
  scrollArea: {
    flex: 1,
  },
  contentContainer: {
    // Add default padding if needed
  },
});

export { ScrollArea, ScrollBar };
