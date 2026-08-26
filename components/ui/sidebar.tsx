"use client";

import * as React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Easing,
  ViewStyle,
  Platform,
} from "react-native";
import { PanelLeft } from "lucide-react-native";
import { useIsMobile } from "./use-mobile";
import { Button } from "./button";
import { Input } from "./input";
import { Separator } from "./separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "./sheet";
import { Skeleton } from "./skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./tooltip";

const SIDEBAR_WIDTH = 256; // 16rem
const SIDEBAR_WIDTH_MOBILE = 288; // 18rem
const SIDEBAR_WIDTH_ICON = 48; // 3rem
const SIDEBAR_KEYBOARD_SHORTCUT = "b";

type SidebarContextProps = {
  state: "expanded" | "collapsed";
  open: boolean;
  setOpen: (open: boolean) => void;
  openMobile: boolean;
  setOpenMobile: (open: boolean) => void;
  isMobile: boolean;
  toggleSidebar: () => void;
};

const SidebarContext = React.createContext<SidebarContextProps | null>(null);

function useSidebar() {
  const context = React.useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider.");
  }
  return context;
}

function SidebarProvider({
  defaultOpen = true,
  open: openProp,
  onOpenChange: setOpenProp,
  style,
  children,
  ...props
}: {
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  style?: ViewStyle;
  children: React.ReactNode;
}) {
  const isMobile = useIsMobile();
  const [openMobile, setOpenMobile] = React.useState(false);

  // Internal state
  const [_open, _setOpen] = React.useState(defaultOpen);
  const open = openProp ?? _open;
  const setOpen = React.useCallback(
    (value: boolean | ((value: boolean) => boolean)) => {
      const openState = typeof value === "function" ? value(open) : value;
      if (setOpenProp) {
        setOpenProp(openState);
      } else {
        _setOpen(openState);
      }
    },
    [setOpenProp, open]
  );

  const toggleSidebar = React.useCallback(() => {
    return isMobile ? setOpenMobile((open) => !open) : setOpen((open) => !open);
  }, [isMobile, setOpen, setOpenMobile]);

  const state = open ? "expanded" : "collapsed";

  const contextValue = React.useMemo<SidebarContextProps>(
    () => ({
      state,
      open,
      setOpen,
      isMobile,
      openMobile,
      setOpenMobile,
      toggleSidebar,
    }),
    [state, open, setOpen, isMobile, openMobile, setOpenMobile, toggleSidebar]
  );

  return (
    <SidebarContext.Provider value={contextValue}>
      <TooltipProvider delayDuration={0}>
        <View style={[styles.provider, style]} {...props}>
          {children}
        </View>
      </TooltipProvider>
    </SidebarContext.Provider>
  );
}

function Sidebar({
  side = "left",
  variant = "sidebar",
  collapsible = "offcanvas",
  style,
  children,
  ...props
}: {
  side?: "left" | "right";
  variant?: "sidebar" | "floating" | "inset";
  collapsible?: "offcanvas" | "icon" | "none";
  style?: ViewStyle;
  children: React.ReactNode;
}) {
  const { isMobile, state, openMobile, setOpenMobile } = useSidebar();
  const widthAnim = React.useRef(new Animated.Value(state === "expanded" ? SIDEBAR_WIDTH : (collapsible === "icon" ? SIDEBAR_WIDTH_ICON : 0))).current;

  React.useEffect(() => {
    if (isMobile) return;
    
    let targetWidth = SIDEBAR_WIDTH;
    if (state === "collapsed") {
        targetWidth = collapsible === "icon" ? SIDEBAR_WIDTH_ICON : 0;
    }

    Animated.timing(widthAnim, {
      toValue: targetWidth,
      duration: 200,
      useNativeDriver: false, // width is not supported by native driver
      easing: Easing.linear,
    }).start();
  }, [state, collapsible, isMobile]);

  if (collapsible === "none") {
    return (
      <View style={[styles.sidebar, { width: SIDEBAR_WIDTH }, style]} {...props}>
        {children}
      </View>
    );
  }

  if (isMobile) {
    return (
      <Sheet open={openMobile} onOpenChange={setOpenMobile} {...props}>
        <SheetContent
          side={side}
          style={styles.sheetContent}
        >
          <SheetHeader style={styles.srOnly}>
            <SheetTitle>Sidebar</SheetTitle>
            <SheetDescription>Displays the mobile sidebar.</SheetDescription>
          </SheetHeader>
          <View style={styles.sheetInner}>{children}</View>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Animated.View
      style={[
        styles.sidebarDesktop,
        { width: widthAnim },
        side === "right" && styles.sidebarRight,
        style,
      ]}
      {...props}
    >
      <View style={styles.sidebarBorder}>
          {children}
      </View>
    </Animated.View>
  );
}

function SidebarTrigger({
  style,
  onPress,
  ...props
}: React.ComponentProps<typeof Button>) {
  const { toggleSidebar } = useSidebar();

  return (
    <Button
      variant="ghost"
      size="icon"
      style={[styles.trigger, style]}
      onPress={(event) => {
        onPress?.(event);
        toggleSidebar();
      }}
      {...props}
    >
      <PanelLeft color="#0f172a" size={20} />
      <View style={styles.srOnly}><Text>Toggle Sidebar</Text></View>
    </Button>
  );
}

function SidebarRail({ style, ...props }: React.ComponentProps<"button"> & { style?: ViewStyle }) {
    // Not fully implemented for RN as hover/resize interactions are different
    // We can just return null or a simple view
    return null;
}

function SidebarInset({ style, ...props }: { style?: ViewStyle; [key: string]: any }) {
  return (
    <View style={[styles.inset, style]} {...props} />
  );
}

function SidebarInput({
  style,
  ...props
}: React.ComponentProps<typeof Input>) {
  return (
    <Input
      style={[styles.input, style]}
      {...props}
    />
  );
}

function SidebarHeader({ style, ...props }: { style?: ViewStyle; children?: React.ReactNode }) {
  return (
    <View style={[styles.header, style]} {...props} />
  );
}

function SidebarFooter({ style, ...props }: { style?: ViewStyle; children?: React.ReactNode }) {
  return (
    <View style={[styles.footer, style]} {...props} />
  );
}

function SidebarSeparator({
  style,
  ...props
}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      style={[styles.separator, style]}
      {...props}
    />
  );
}

function SidebarContent({ style, ...props }: { style?: ViewStyle; children?: React.ReactNode }) {
  return (
    <View style={[styles.content, style]} {...props} />
  );
}

function SidebarGroup({ style, ...props }: { style?: ViewStyle; children?: React.ReactNode }) {
  return (
    <View style={[styles.group, style]} {...props} />
  );
}

function SidebarGroupLabel({
  asChild = false,
  style,
  children,
  ...props
}: {
    asChild?: boolean;
    style?: ViewStyle;
    children?: React.ReactNode;
}) {
  if (asChild) {
      return <View style={style} {...props}>{children}</View>;
  }
  return (
    <View style={[styles.groupLabel, style]} {...props}>
        <Text style={styles.groupLabelText}>{children}</Text>
    </View>
  );
}

function SidebarGroupAction({
  asChild = false,
  style,
  children,
  onPress,
  ...props
}: {
    asChild?: boolean;
    style?: ViewStyle;
    children?: React.ReactNode;
    onPress?: () => void;
}) {
  if (asChild) {
      return <TouchableOpacity onPress={onPress} style={style} {...props}>{children}</TouchableOpacity>;
  }
  return (
    <TouchableOpacity style={[styles.groupAction, style]} onPress={onPress} {...props}>
        {children}
    </TouchableOpacity>
  );
}

function SidebarGroupContent({
  style,
  ...props
}: {
    style?: ViewStyle;
    children?: React.ReactNode;
}) {
  return (
    <View style={[styles.groupContent, style]} {...props} />
  );
}

function SidebarMenu({ style, ...props }: { style?: ViewStyle; children?: React.ReactNode }) {
  return (
    <View style={[styles.menu, style]} {...props} />
  );
}

function SidebarMenuItem({ style, ...props }: { style?: ViewStyle; children?: React.ReactNode }) {
  return (
    <View style={[styles.menuItem, style]} {...props} />
  );
}

function SidebarMenuButton({
  asChild = false,
  isActive = false,
  variant = "default",
  size = "default",
  tooltip,
  style,
  children,
  onPress,
  ...props
}: {
    asChild?: boolean;
    isActive?: boolean;
    variant?: "default" | "outline";
    size?: "default" | "sm" | "lg";
    tooltip?: string | any;
    style?: ViewStyle;
    children?: React.ReactNode;
    onPress?: () => void;
}) {
  const { isMobile, state } = useSidebar();

  const getVariantStyle = () => {
      if (variant === 'outline') return styles.menuButtonOutline;
      return null;
  };
  
  const getSizeStyle = () => {
      if (size === 'sm') return styles.menuButtonSm;
      if (size === 'lg') return styles.menuButtonLg;
      return styles.menuButtonDefault;
  };

  const button = (
    <TouchableOpacity
      style={[
        styles.menuButton,
        getVariantStyle(),
        getSizeStyle(),
        isActive && styles.menuButtonActive,
        style
      ]}
      onPress={onPress}
      {...props}
    >
        {/* We can iterate children to style text/icon if needed, but for now assuming children are styled or are icons/text */}
        {/* React Native doesn't cascade styles like CSS, so children need to handle their own color if not inherited explicitly */}
        {/* But we can wrap in a context or clone if strictly necessary. Simpler to just render. */}
        {children}
    </TouchableOpacity>
  );

  if (!tooltip) {
    return button;
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
          {button}
      </TooltipTrigger>
      <TooltipContent
        side="right"
        style={state !== "collapsed" || isMobile ? { display: 'none' } : undefined}
      >
          {typeof tooltip === 'string' ? tooltip : tooltip.children}
      </TooltipContent>
    </Tooltip>
  );
}

function SidebarMenuAction({
  asChild = false,
  showOnHover = false,
  style,
  children,
  ...props
}: {
    asChild?: boolean;
    showOnHover?: boolean;
    style?: ViewStyle;
    children?: React.ReactNode;
    [key: string]: any;
}) {
  // showOnHover is hard in RN without mouse. We'll ignore it or show always/never.
  // Showing always for now if present.
  
  if (asChild) {
      return <View style={style} {...props}>{children}</View>;
  }

  return (
    <TouchableOpacity style={[styles.menuAction, style]} {...props}>
        {children}
    </TouchableOpacity>
  );
}

function SidebarMenuBadge({
  style,
  children,
  ...props
}: {
    style?: ViewStyle;
    children?: React.ReactNode;
}) {
  return (
    <View style={[styles.menuBadge, style]} {...props}>
        <Text style={styles.menuBadgeText}>{children}</Text>
    </View>
  );
}

function SidebarMenuSkeleton({
  showIcon = false,
  style,
  ...props
}: {
    showIcon?: boolean;
    style?: ViewStyle;
}) {
  return (
    <View style={[styles.menuSkeleton, style]} {...props}>
      {showIcon && (
        <Skeleton style={styles.menuSkeletonIcon} />
      )}
      <Skeleton style={styles.menuSkeletonText} />
    </View>
  );
}

function SidebarMenuSub({ style, ...props }: { style?: ViewStyle; children?: React.ReactNode }) {
  return (
    <View style={[styles.menuSub, style]} {...props} />
  );
}

function SidebarMenuSubItem({ style, ...props }: { style?: ViewStyle; children?: React.ReactNode }) {
  return (
    <View style={[styles.menuSubItem, style]} {...props} />
  );
}

function SidebarMenuSubButton({
  asChild = false,
  size = "md",
  isActive = false,
  style,
  children,
  onPress,
  ...props
}: {
    asChild?: boolean;
    size?: "sm" | "md";
    isActive?: boolean;
    style?: ViewStyle;
    children?: React.ReactNode;
    onPress?: () => void;
}) {
  return (
    <TouchableOpacity
        style={[
            styles.menuSubButton,
            size === 'sm' ? styles.menuSubButtonSm : styles.menuSubButtonMd,
            isActive && styles.menuSubButtonActive,
            style
        ]}
        onPress={onPress}
        {...props}
    >
        {children}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  provider: {
    flex: 1,
    flexDirection: 'row',
    width: '100%',
    height: '100%',
  },
  sidebar: {
    backgroundColor: '#f8fafc', // bg-sidebar
    borderRightWidth: 1,
    borderRightColor: '#e2e8f0', // sidebar-border
    height: '100%',
  },
  sidebarDesktop: {
    height: '100%',
    backgroundColor: '#f8fafc',
    borderRightWidth: 1,
    borderRightColor: '#e2e8f0',
    overflow: 'hidden',
  },
  sidebarRight: {
      borderRightWidth: 0,
      borderLeftWidth: 1,
      borderLeftColor: '#e2e8f0',
  },
  sidebarBorder: {
      flex: 1,
      width: SIDEBAR_WIDTH, // Ensure content has width even if container clips
  },
  sheetContent: {
      padding: 0,
      width: SIDEBAR_WIDTH_MOBILE,
      backgroundColor: '#f8fafc',
  },
  sheetInner: {
      flex: 1,
      height: '100%',
  },
  srOnly: {
      width: 0,
      height: 0,
      opacity: 0,
  },
  trigger: {
      width: 28,
      height: 28,
  },
  inset: {
      flex: 1,
      backgroundColor: '#ffffff',
  },
  input: {
      backgroundColor: '#ffffff',
      height: 32,
      shadowOpacity: 0,
  },
  header: {
      padding: 8,
      gap: 8,
  },
  footer: {
      padding: 8,
      gap: 8,
      marginTop: 'auto',
  },
  separator: {
      marginHorizontal: 8,
      backgroundColor: '#e2e8f0',
  },
  content: {
      flex: 1,
      padding: 8,
      gap: 8,
  },
  group: {
      padding: 8,
      width: '100%',
  },
  groupLabel: {
      paddingHorizontal: 8,
      height: 32,
      justifyContent: 'center',
  },
  groupLabelText: {
      color: '#64748b', // sidebar-foreground/70
      fontSize: 12,
      fontWeight: '500',
  },
  groupAction: {
      position: 'absolute',
      top: 14,
      right: 12,
      width: 20,
      height: 20,
      justifyContent: 'center',
      alignItems: 'center',
  },
  groupContent: {
      width: '100%',
  },
  menu: {
      width: '100%',
      gap: 4,
  },
  menuItem: {
      position: 'relative',
  },
  menuButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      borderRadius: 6,
      padding: 8,
      width: '100%',
  },
  menuButtonActive: {
      backgroundColor: '#e2e8f0', // sidebar-accent
      // text color logic needs handling in children or state passing
  },
  menuButtonOutline: {
      borderWidth: 1,
      borderColor: '#e2e8f0',
      backgroundColor: '#ffffff',
  },
  menuButtonDefault: {
      height: 32,
  },
  menuButtonSm: {
      height: 28,
  },
  menuButtonLg: {
      height: 48,
  },
  menuAction: {
      position: 'absolute',
      right: 4,
      top: 6,
      width: 20,
      height: 20,
      justifyContent: 'center',
      alignItems: 'center',
  },
  menuBadge: {
      position: 'absolute',
      right: 4,
      height: 20,
      minWidth: 20,
      justifyContent: 'center',
      alignItems: 'center',
      borderRadius: 4,
      paddingHorizontal: 4,
  },
  menuBadgeText: {
      fontSize: 12,
      color: '#0f172a',
      fontWeight: '500',
  },
  menuSkeleton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      height: 32,
      paddingHorizontal: 8,
  },
  menuSkeletonIcon: {
      width: 16,
      height: 16,
      borderRadius: 4,
  },
  menuSkeletonText: {
      height: 16,
      flex: 1,
  },
  menuSub: {
      marginLeft: 14,
      borderLeftWidth: 1,
      borderLeftColor: '#e2e8f0',
      paddingLeft: 10,
      paddingVertical: 2,
      gap: 4,
  },
  menuSubItem: {},
  menuSubButton: {
      borderRadius: 4,
      paddingHorizontal: 8,
      paddingVertical: 4,
  },
  menuSubButtonActive: {
      backgroundColor: '#e2e8f0',
  },
  menuSubButtonSm: {
      height: 28,
      justifyContent: 'center',
  },
  menuSubButtonMd: {
      height: 32,
      justifyContent: 'center',
  },
});

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
};
