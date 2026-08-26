"use client";

import * as React from "react";
import { View, Text, Modal, TouchableOpacity, StyleSheet, TouchableWithoutFeedback, Platform } from "react-native";
import { X } from "lucide-react-native";

interface DrawerContextValue {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const DrawerContext = React.createContext<DrawerContextValue>({
  open: false,
  onOpenChange: () => {},
});

const Drawer = ({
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
    <DrawerContext.Provider value={{ open: !!show, onOpenChange: handleOpenChange }}>
      {children}
    </DrawerContext.Provider>
  );
};

const DrawerTrigger = ({
  asChild,
  children,
  onPress,
  style,
  ...props
}: {
  asChild?: boolean;
  children: React.ReactNode;
  onPress?: () => void;
  style?: any;
}) => {
  const { onOpenChange } = React.useContext(DrawerContext);

  return (
    <TouchableOpacity
      style={style}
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

const DrawerPortal = ({ children }: { children: React.ReactNode }) => {
  return <>{children}</>;
};

const DrawerClose = ({
  asChild,
  children,
  onPress,
  style,
  ...props
}: {
  asChild?: boolean;
  children?: React.ReactNode;
  onPress?: () => void;
  style?: any;
}) => {
  const { onOpenChange } = React.useContext(DrawerContext);

  return (
    <TouchableOpacity
      style={style}
      onPress={(e) => {
        onPress?.();
        onOpenChange(false);
      }}
      {...props}
    >
      {children || <X size={24} color="#000" />}
    </TouchableOpacity>
  );
};

const DrawerOverlay = ({ style, ...props }: any) => {
  return null; // Handled by Modal
};

const DrawerContent = ({
  children,
  style,
  ...props
}: {
  children: React.ReactNode;
  style?: any;
}) => {
  const { open, onOpenChange } = React.useContext(DrawerContext);

  return (
    <Modal
      transparent={true}
      visible={open}
      onRequestClose={() => onOpenChange(false)}
      animationType="slide"
    >
      <TouchableWithoutFeedback onPress={() => onOpenChange(false)}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={[styles.content, style]} {...props}>
              <View style={styles.handle} />
              {children}
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const DrawerHeader = ({
  style,
  ...props
}: {
  style?: any;
  children: React.ReactNode;
}) => (
  <View style={[styles.header, style]} {...props} />
);

const DrawerFooter = ({
  style,
  ...props
}: {
  style?: any;
  children: React.ReactNode;
}) => (
  <View style={[styles.footer, style]} {...props} />
);

const DrawerTitle = ({
  style,
  ...props
}: {
  style?: any;
  children: React.ReactNode;
}) => (
  <Text style={[styles.title, style]} {...props} />
);

const DrawerDescription = ({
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
    justifyContent: 'flex-end',
  },
  content: {
    backgroundColor: 'white',
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    padding: 16,
    width: '100%',
    maxHeight: '90%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: '#e2e8f0',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 8,
  },
  header: {
    marginBottom: 16,
  },
  footer: {
    marginTop: 16,
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 4,
    textAlign: 'center',
  },
  description: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
  },
});

export {
  Drawer,
  DrawerPortal,
  DrawerOverlay,
  DrawerTrigger,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
};
