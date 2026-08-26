import * as React from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TouchableWithoutFeedback,
  ViewStyle,
  TextStyle,
} from "react-native";

interface AlertDialogContextValue {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const AlertDialogContext = React.createContext<AlertDialogContextValue | undefined>(
  undefined
);

interface AlertDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

function AlertDialog({
  open: openProp,
  onOpenChange,
  defaultOpen = false,
  children,
}: AlertDialogProps) {
  const [open, setOpen] = React.useState(defaultOpen);

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (onOpenChange) {
      onOpenChange(newOpen);
    }
  };

  const isControlled = openProp !== undefined;
  const currentOpen = isControlled ? openProp : open;

  return (
    <AlertDialogContext.Provider
      value={{
        open: currentOpen!,
        onOpenChange: isControlled ? onOpenChange! : handleOpenChange,
      }}
    >
      {children}
    </AlertDialogContext.Provider>
  );
}

interface AlertDialogTriggerProps {
  asChild?: boolean;
  children: React.ReactNode;
  style?: ViewStyle;
}

function AlertDialogTrigger({ children, style }: AlertDialogTriggerProps) {
  const context = React.useContext(AlertDialogContext);
  if (!context) throw new Error("AlertDialogTrigger must be used within AlertDialog");

  return (
    <TouchableOpacity
      style={style}
      onPress={() => context.onOpenChange(true)}
      activeOpacity={0.7}
    >
      {children}
    </TouchableOpacity>
  );
}

interface AlertDialogContentProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

function AlertDialogContent({ children, style }: AlertDialogContentProps) {
  const context = React.useContext(AlertDialogContext);
  if (!context) throw new Error("AlertDialogContent must be used within AlertDialog");

  if (!context.open) return null;

  return (
    <Modal
      transparent
      animationType="fade"
      visible={context.open}
      onRequestClose={() => context.onOpenChange(false)}
    >
      <TouchableWithoutFeedback onPress={() => context.onOpenChange(false)}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={[styles.content, style]}>{children}</View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

function AlertDialogHeader({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  return <View style={[styles.header, style]}>{children}</View>;
}

function AlertDialogFooter({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  return <View style={[styles.footer, style]}>{children}</View>;
}

function AlertDialogTitle({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: TextStyle;
}) {
  return <Text style={[styles.title, style]}>{children}</Text>;
}

function AlertDialogDescription({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: TextStyle;
}) {
  return <Text style={[styles.description, style]}>{children}</Text>;
}

interface AlertDialogActionProps {
  children: React.ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

function AlertDialogAction({
  children,
  onPress,
  style,
  textStyle,
}: AlertDialogActionProps) {
  const context = React.useContext(AlertDialogContext);
  
  const handlePress = () => {
    if (onPress) onPress();
    context?.onOpenChange(false);
  };

  return (
    <TouchableOpacity
      style={[styles.button, styles.actionButton, style]}
      onPress={handlePress}
    >
      <Text style={[styles.buttonText, styles.actionButtonText, textStyle]}>
        {children}
      </Text>
    </TouchableOpacity>
  );
}

interface AlertDialogCancelProps {
  children: React.ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

function AlertDialogCancel({
  children,
  onPress,
  style,
  textStyle,
}: AlertDialogCancelProps) {
  const context = React.useContext(AlertDialogContext);

  const handlePress = () => {
    if (onPress) onPress();
    context?.onOpenChange(false);
  };

  return (
    <TouchableOpacity
      style={[styles.button, styles.cancelButton, style]}
      onPress={handlePress}
    >
      <Text style={[styles.buttonText, styles.cancelButtonText, textStyle]}>
        {children}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  content: {
    backgroundColor: "white",
    borderRadius: 8,
    padding: 24,
    width: "100%",
    maxWidth: 400,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  header: {
    marginBottom: 16,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
    marginTop: 24,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
    color: "#0f172a",
  },
  description: {
    fontSize: 14,
    color: "#64748b",
  },
  button: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    fontSize: 14,
    fontWeight: "500",
  },
  actionButton: {
    backgroundColor: "#0f172a",
  },
  actionButtonText: {
    color: "white",
  },
  cancelButton: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  cancelButtonText: {
    color: "#0f172a",
  },
});

export {
  AlertDialog,
  AlertDialogPortal,
  AlertDialogOverlay,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
};
