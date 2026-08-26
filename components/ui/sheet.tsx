import * as React from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
  StyleSheet,
  Dimensions,
  Platform,
  ScrollView,
} from "react-native";
import { X } from "lucide-react-native";

// Context for Sheet state
interface SheetContextValue {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const SheetContext = React.createContext<SheetContextValue>({
  open: false,
  onOpenChange: () => {},
});

const Sheet = ({
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
  defaultOpen = false,
  children,
}: {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) => {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  
  const open = controlledOpen !== undefined ? controlledOpen : uncontrolledOpen;
  const onOpenChange = controlledOnOpenChange || setUncontrolledOpen;

  return (
    <SheetContext.Provider value={{ open, onOpenChange }}>
      {children}
    </SheetContext.Provider>
  );
};

const SheetTrigger = ({
  children,
  asChild,
  style,
  ...props
}: {
  children: React.ReactNode;
  asChild?: boolean;
  style?: any;
  [key: string]: any;
}) => {
  const { onOpenChange } = React.useContext(SheetContext);

  // If asChild is true, we assume the child handles the press, 
  // but in React Native we often need to wrap it or clone it.
  // For simplicity, we'll wrap in TouchableOpacity if it's not "asChild" 
  // or just attach the handler. 
  // Since we can't easily clone elements with new props in RN without limitations,
  // we'll default to wrapping.
  
  return (
    <TouchableOpacity
      style={style}
      onPress={() => onOpenChange(true)}
      {...props}
    >
      {children}
    </TouchableOpacity>
  );
};

const SheetClose = ({
  children,
  asChild,
  style,
  ...props
}: {
  children: React.ReactNode;
  asChild?: boolean;
  style?: any;
  [key: string]: any;
}) => {
  const { onOpenChange } = React.useContext(SheetContext);

  return (
    <TouchableOpacity
      style={style}
      onPress={() => onOpenChange(false)}
      {...props}
    >
      {children}
    </TouchableOpacity>
  );
};

const SheetPortal = ({ children }: { children: React.ReactNode }) => {
  // In RN Modal acts as a Portal
  return <>{children}</>;
};

const SheetOverlay = ({ style }: { style?: any }) => {
  // Handled inside SheetContent's Modal structure
  return null;
};

const SheetContent = ({
  children,
  side = "right",
  style,
  ...props
}: {
  children: React.ReactNode;
  side?: "top" | "bottom" | "left" | "right";
  style?: any;
  [key: string]: any;
}) => {
  const { open, onOpenChange } = React.useContext(SheetContext);

  if (!open) return null;

  const getContentStyle = () => {
    switch (side) {
      case "top":
        return styles.contentTop;
      case "bottom":
        return styles.contentBottom;
      case "left":
        return styles.contentLeft;
      case "right":
        return styles.contentRight;
      default:
        return styles.contentRight;
    }
  };

  return (
    <Modal
      transparent
      visible={open}
      animationType="fade" // We can try 'slide' but it's only from bottom. For side sheets, fade + layout is safer.
      onRequestClose={() => onOpenChange(false)}
    >
      <View style={styles.overlayContainer}>
        <TouchableWithoutFeedback onPress={() => onOpenChange(false)}>
          <View style={styles.backdrop} />
        </TouchableWithoutFeedback>
        
        <View style={[styles.content, getContentStyle(), style]} {...props}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => onOpenChange(false)}
          >
            <X size={24} color="#000" />
            <View style={styles.srOnly}><Text>Close</Text></View>
          </TouchableOpacity>
          {children}
        </View>
      </View>
    </Modal>
  );
};

const SheetHeader = ({ style, ...props }: { style?: any; [key: string]: any }) => (
  <View style={[styles.header, style]} {...props} />
);

const SheetFooter = ({ style, ...props }: { style?: any; [key: string]: any }) => (
  <View style={[styles.footer, style]} {...props} />
);

const SheetTitle = ({ style, ...props }: { style?: any; [key: string]: any }) => (
  <Text style={[styles.title, style]} {...props} />
);

const SheetDescription = ({ style, ...props }: { style?: any; [key: string]: any }) => (
  <Text style={[styles.description, style]} {...props} />
);

const { width, height } = Dimensions.get("window");

const styles = StyleSheet.create({
  overlayContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    flexDirection: 'row', // Default for side sheets
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  content: {
    backgroundColor: '#fff',
    padding: 24,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    position: 'absolute',
  },
  contentRight: {
    right: 0,
    top: 0,
    bottom: 0,
    width: width * 0.75,
    maxWidth: 400,
    borderLeftWidth: 1,
    borderLeftColor: '#e2e8f0',
  },
  contentLeft: {
    left: 0,
    top: 0,
    bottom: 0,
    width: width * 0.75,
    maxWidth: 400,
    borderRightWidth: 1,
    borderRightColor: '#e2e8f0',
  },
  contentTop: {
    top: 0,
    left: 0,
    right: 0,
    height: 'auto',
    minHeight: 200,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  contentBottom: {
    bottom: 0,
    left: 0,
    right: 0,
    height: 'auto',
    minHeight: 200,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  closeButton: {
    position: 'absolute',
    right: 16,
    top: 16,
    zIndex: 10,
    opacity: 0.7,
  },
  header: {
    flexDirection: 'column',
    marginBottom: 16,
    gap: 8,
  },
  footer: {
    flexDirection: 'column',
    marginTop: 'auto',
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0f172a',
  },
  description: {
    fontSize: 14,
    color: '#64748b',
  },
  srOnly: {
    width: 0,
    height: 0,
    opacity: 0,
  },
});

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
};
