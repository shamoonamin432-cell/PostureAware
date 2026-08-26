import * as React from "react";
import {
  View,
  Image,
  Text,
  StyleSheet,
  ImageStyle,
  ViewStyle,
  TextStyle,
  ImageSourcePropType,
} from "react-native";

interface AvatarContextValue {
  hasError: boolean;
  setHasError: (error: boolean) => void;
}

const AvatarContext = React.createContext<AvatarContextValue | undefined>(
  undefined
);

interface AvatarProps {
  style?: ViewStyle;
  children: React.ReactNode;
}

function Avatar({ style, children }: AvatarProps) {
  const [hasError, setHasError] = React.useState(false);

  return (
    <AvatarContext.Provider value={{ hasError, setHasError }}>
      <View style={[styles.avatar, style]}>{children}</View>
    </AvatarContext.Provider>
  );
}

interface AvatarImageProps {
  source: ImageSourcePropType | { uri: string };
  style?: ImageStyle;
}

function AvatarImage({ source, style }: AvatarImageProps) {
  const context = React.useContext(AvatarContext);
  if (!context) throw new Error("AvatarImage must be used within Avatar");

  if (context.hasError) return null;

  return (
    <Image
      source={source}
      style={[styles.image, style]}
      onError={() => context.setHasError(true)}
    />
  );
}

interface AvatarFallbackProps {
  style?: ViewStyle;
  textStyle?: TextStyle;
  children: React.ReactNode;
}

function AvatarFallback({ style, textStyle, children }: AvatarFallbackProps) {
  const context = React.useContext(AvatarContext);
  if (!context) throw new Error("AvatarFallback must be used within Avatar");

  if (!context.hasError) return null;

  return (
    <View style={[styles.fallback, style]}>
      <Text style={[styles.fallbackText, textStyle]}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    position: "relative",
    flexDirection: "row", // Ensure children stack correctly if needed
    width: 40,
    height: 40,
    overflow: "hidden",
    borderRadius: 20,
  },
  image: {
    width: "100%",
    height: "100%",
    aspectRatio: 1,
  },
  fallback: {
    flex: 1,
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#e2e8f0", // muted
    borderRadius: 20,
  },
  fallbackText: {
    fontSize: 16,
    fontWeight: "500",
    color: "#64748b",
  },
});

export { Avatar, AvatarImage, AvatarFallback };

