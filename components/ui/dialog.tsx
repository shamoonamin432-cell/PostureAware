import * as React from "react";
import { View, Text, Modal, TouchableOpacity, StyleSheet, TouchableWithoutFeedback } from "react-native";
import { X } from "lucide-react-native";

interface DialogContextValue {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const DialogContext = React.createContext<DialogContextValue>({
  open: false,
  onOpenChange: () => {},
});

const Dialog = ({
  open,
  onOpenChange,
  children,
}: {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}) => {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false);
  const isControlled = open !== undefined;
  const show = isControlled ? open : uncontrolledOpen;
  const handleOpenChange = (newOpen: boolean) => {
    if (!isControlled) {
      setUncontrolledOpen(newOpen);
    }
    onOpenChange?.(newOpen);
  };

  return (
    <DialogContext.Provider value={{ open: !!show, onOpenChange: handleOpenChange }}>
      {children}
    </DialogContext.Provider>
  );
};

const DialogTrigger = ({
  asChild,
  children,
  onPress,
  ...props
}: {
  asChild?: boolean;
  children: React.ReactNode;
  onPress?: () => void;
}) => {
  const { onOpenChange } = React.useContext(DialogContext);

  // If asChild is true, we assume the child is a Touchable component
  // and we clone it to add the onPress handler.
  // For React Native simplicity, we'll wrap in TouchableOpacity if not asChild,
  // or just pass the handler if it's a custom component that accepts onPress.
  
  // Simplified: Always wrap in TouchableOpacity for now unless it's a specific pattern.
  // But to match web API where it might be a button, we'll just wrap.
  
  return (
    <TouchableOpacity
      onPress={(e) => {
        onPress?.();
        onOpenChange(true);
      }}
      {...props}
    >
      {children}
    </TouchableOpacity>
  );
};

const DialogPortal = ({ children }: { children: React.ReactNode }) => {
  // In React Native, Modal acts as a portal.
  // We don't need a separate Portal component usually, 
  // but we keep the structure for compatibility.
  return <>{children}</>;
};

const DialogOverlay = ({ ...props }: any) => {
    // Handled by Modal transparent background usually, but can be explicit
    return null;
}

const DialogContent = ({
  children,
  style,
  ...props
}: {
  children: React.ReactNode;
  style?: any;
}) => {
  const { open, onOpenChange } = React.useContext(DialogContext);

  return (
    <Modal
      transparent={true}
      visible={open}
      onRequestClose={() => onOpenChange(false)}
      animationType="fade"
    >
      <TouchableWithoutFeedback onPress={() => onOpenChange(false)}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={[styles.content, style]} {...props}>
              {children}
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => onOpenChange(false)}
              >
                <X size={20} color="#64748B" />
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const DialogHeader = ({
  style,
  ...props
}: {
  style?: any;
  children: React.ReactNode;
}) => (
  <View style={[styles.header, style]} {...props} />
);

const DialogFooter = ({
  style,
  ...props
}: {
  style?: any;
  children: React.ReactNode;
}) => (
  <View style={[styles.footer, style]} {...props} />
);

const DialogTitle = ({
  style,
  ...props
}: {
  style?: any;
  children: React.ReactNode;
}) => (
  <Text style={[styles.title, style]} {...props} />
);

const DialogDescription = ({
  style,
  ...props
}: {
  style?: any;
  children: React.ReactNode;
}) => (
  <Text style={[styles.description, style]} {...props} />
);

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  content: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  header: {
    marginBottom: 16,
  },
  footer: {
    marginTop: 24,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    color: '#64748B',
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    opacity: 0.7,
  },
});

export {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
};
