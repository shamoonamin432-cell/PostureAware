import * as React from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  SafeAreaView,
  TouchableOpacity,
  ViewStyle,
  TextStyle,
  DeviceEventEmitter,
} from "react-native";
import { X } from "lucide-react-native";
import { useTheme } from "@react-navigation/native"; // Assuming React Navigation or similar, or just remove if not used. 
// Actually shadcn/ui uses next-themes. We can just use a simple prop or context.

// Simple Event Emitter for Toast
const SHOW_TOAST_EVENT = "SHOW_TOAST";

type ToastType = "normal" | "success" | "error" | "info" | "warning";

interface ToastOptions {
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  duration?: number;
}

interface ToastData extends ToastOptions {
  id: string;
  title: string;
  type: ToastType;
}

const toastFn = (title: string, options?: ToastOptions) => {
  DeviceEventEmitter.emit(SHOW_TOAST_EVENT, {
    id: Math.random().toString(36).substr(2, 9),
    title,
    type: "normal",
    ...options,
  });
};

toastFn.success = (title: string, options?: ToastOptions) => {
  DeviceEventEmitter.emit(SHOW_TOAST_EVENT, {
    id: Math.random().toString(36).substr(2, 9),
    title,
    type: "success",
    ...options,
  });
};

toastFn.error = (title: string, options?: ToastOptions) => {
  DeviceEventEmitter.emit(SHOW_TOAST_EVENT, {
    id: Math.random().toString(36).substr(2, 9),
    title,
    type: "error",
    ...options,
  });
};

// ... add other types if needed

export const toast = toastFn;

interface ToasterProps {
  theme?: "light" | "dark" | "system";
  style?: ViewStyle;
}

function Toaster({ theme, style }: ToasterProps) {
  const [toasts, setToasts] = React.useState<ToastData[]>([]);

  React.useEffect(() => {
    const subscription = DeviceEventEmitter.addListener(
      SHOW_TOAST_EVENT,
      (newToast: ToastData) => {
        setToasts((prev) => [...prev, newToast]);
        
        // Auto dismiss
        setTimeout(() => {
          removeToast(newToast.id);
        }, newToast.duration || 4000);
      }
    );

    return () => {
      subscription.remove();
    };
  }, []);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <View style={[styles.toasterContainer, style]} pointerEvents="box-none">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} onDismiss={() => removeToast(t.id)} />
      ))}
    </View>
  );
}

function ToastItem({ toast, onDismiss }: { toast: ToastData; onDismiss: () => void }) {
  const fadeAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <Animated.View style={[styles.toast, { opacity: fadeAnim }]}>
      <View style={styles.content}>
        <Text style={styles.title}>{toast.title}</Text>
        {toast.description && (
          <Text style={styles.description}>{toast.description}</Text>
        )}
      </View>
      {toast.action && (
        <TouchableOpacity onPress={toast.action.onClick} style={styles.actionBtn}>
          <Text style={styles.actionText}>{toast.action.label}</Text>
        </TouchableOpacity>
      )}
      <TouchableOpacity onPress={onDismiss} style={styles.closeBtn}>
        <X size={16} color="#64748B" />
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toasterContainer: {
    position: "absolute",
    bottom: 40,
    left: 20,
    right: 20,
    alignItems: "center",
    zIndex: 9999,
    gap: 10,
  },
  toast: {
    width: "100%",
    backgroundColor: "white",
    borderRadius: 8,
    padding: 16,
    flexDirection: "row",
    alignItems: "flex-start",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  content: {
    flex: 1,
    marginRight: 8,
  },
  title: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0F172A",
    marginBottom: 4,
  },
  description: {
    fontSize: 13,
    color: "#64748B",
  },
  actionBtn: {
    marginRight: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#0F172A",
    borderRadius: 6,
  },
  actionText: {
    color: "white",
    fontSize: 12,
    fontWeight: "500",
  },
  closeBtn: {
    padding: 4,
  },
});

export { Toaster };
