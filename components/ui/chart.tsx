import * as React from "react";
import { View, Text, StyleSheet } from "react-native";

// Format: { THEME_NAME: CSS_SELECTOR }
const THEMES = { light: "", dark: ".dark" } as const;

export type ChartConfig = {
  [k in string]: {
    label?: React.ReactNode;
    icon?: React.ComponentType;
  } & (
    | { color?: string; theme?: never }
    | { color?: never; theme: Record<keyof typeof THEMES, string> }
    | { color?: string; theme?: Record<keyof typeof THEMES, string> } // permissive
  );
};

type ChartContextProps = {
  config: ChartConfig;
};

const ChartContext = React.createContext<ChartContextProps | null>(null);

function useChart() {
  const context = React.useContext(ChartContext);

  if (!context) {
    throw new Error("useChart must be used within a <ChartContainer />");
  }

  return context;
}

function ChartContainer({
  id,
  className,
  children,
  config,
  ...props
}: {
  id?: string;
  className?: string;
  children: React.ReactNode;
  config: ChartConfig;
  [key: string]: any;
}) {
  return (
    <ChartContext.Provider value={{ config }}>
      <View style={styles.container} {...props}>
        {/* Placeholder for charts */}
        {children}
      </View>
    </ChartContext.Provider>
  );
}

const ChartStyle = ({ id, config }: { id: string; config: ChartConfig }) => {
  return null;
};

const ChartTooltip = View;

function ChartTooltipContent(props: any) {
  return null;
}

const ChartLegend = View;

function ChartLegendContent(props: any) {
  return null;
}

const styles = StyleSheet.create({
  container: {
    // Basic container style
  },
});

export {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  ChartStyle,
};
