import * as React from "react";
import { View, TouchableOpacity, LayoutAnimation, Platform, UIManager, ViewStyle } from "react-native";

if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface CollapsibleContextValue {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  disabled?: boolean;
}

const CollapsibleContext = React.createContext<CollapsibleContextValue | undefined>(undefined);

function useCollapsible() {
  const context = React.useContext(CollapsibleContext);
  if (!context) {
    throw new Error("useCollapsible must be used within a Collapsible");
  }
  return context;
}

interface CollapsibleProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  defaultOpen?: boolean;
  disabled?: boolean;
  children?: React.ReactNode;
  style?: ViewStyle;
}

function Collapsible({
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
  defaultOpen = false,
  disabled = false,
  children,
  style,
}: CollapsibleProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;

  const onOpenChange = React.useCallback((newOpen: boolean) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    if (isControlled) {
      controlledOnOpenChange?.(newOpen);
    } else {
      setUncontrolledOpen(newOpen);
    }
  }, [isControlled, controlledOnOpenChange]);

  return (
    <CollapsibleContext.Provider value={{ open, onOpenChange, disabled }}>
      <View style={style}>{children}</View>
    </CollapsibleContext.Provider>
  );
}

interface CollapsibleTriggerProps {
  children?: React.ReactNode;
  style?: ViewStyle;
}

function CollapsibleTrigger({ children, style, ...props }: CollapsibleTriggerProps) {
  const { open, onOpenChange, disabled } = useCollapsible();
  return (
    <TouchableOpacity
      onPress={() => !disabled && onOpenChange(!open)}
      disabled={disabled}
      style={style}
      {...props}
    >
      {children}
    </TouchableOpacity>
  );
}

interface CollapsibleContentProps {
  children?: React.ReactNode;
  style?: ViewStyle;
}

function CollapsibleContent({ children, style, ...props }: CollapsibleContentProps) {
  const { open } = useCollapsible();
  if (!open) return null;
  return (
    <View style={style} {...props}>
      {children}
    </View>
  );
}

export { Collapsible, CollapsibleTrigger, CollapsibleContent };
