import * as React from "react";
import { View, StyleSheet, ViewStyle } from "react-native";
import { GripVertical } from "lucide-react-native";

interface ResizablePanelGroupProps {
  direction?: "horizontal" | "vertical";
  className?: string; // Ignored in RN
  style?: ViewStyle;
  children: React.ReactNode;
}

const ResizablePanelGroupContext = React.createContext<{
  direction: "horizontal" | "vertical";
}>({ direction: "horizontal" });

function ResizablePanelGroup({
  direction = "horizontal",
  className,
  style,
  children,
  ...props
}: ResizablePanelGroupProps) {
  return (
    <ResizablePanelGroupContext.Provider value={{ direction }}>
      <View
        style={[
          styles.group,
          direction === "vertical" ? styles.vertical : styles.horizontal,
          style,
        ]}
        {...props}
      >
        {children}
      </View>
    </ResizablePanelGroupContext.Provider>
  );
}

interface ResizablePanelProps {
  defaultSize?: number;
  maxSize?: number;
  minSize?: number;
  className?: string;
  style?: ViewStyle;
  children?: React.ReactNode;
}

function ResizablePanel({
  defaultSize,
  maxSize,
  minSize,
  className,
  style,
  children,
  ...props
}: ResizablePanelProps) {
  // Use defaultSize as flex value if provided, otherwise 1
  const flex = defaultSize !== undefined ? defaultSize : 1;

  return (
    <View style={[styles.panel, { flex }, style]} {...props}>
      {children}
    </View>
  );
}

interface ResizableHandleProps {
  withHandle?: boolean;
  className?: string;
  style?: ViewStyle;
}

function ResizableHandle({
  withHandle,
  className,
  style,
  ...props
}: ResizableHandleProps) {
  const { direction } = React.useContext(ResizablePanelGroupContext);

  return (
    <View
      style={[
        styles.handle,
        direction === "vertical" ? styles.handleVertical : styles.handleHorizontal,
        style,
      ]}
      {...props}
    >
      {withHandle && (
        <View style={styles.handleIconContainer}>
          <GripVertical size={10} color="#0f172a" />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
  horizontal: {
    flexDirection: "row",
  },
  vertical: {
    flexDirection: "column",
  },
  panel: {
    // 
  },
  handle: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#e2e8f0", // border color
    zIndex: 10,
  },
  handleHorizontal: {
    width: 1,
    height: "100%",
  },
  handleVertical: {
    height: 1,
    width: "100%",
  },
  handleIconContainer: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 4,
    width: 12,
    height: 16,
    alignItems: "center",
    justifyContent: "center",
    // Position absolute to float over the line
    position: "absolute",
  },
});

export { ResizablePanelGroup, ResizablePanel, ResizableHandle };
