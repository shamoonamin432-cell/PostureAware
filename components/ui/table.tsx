import * as React from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";

const Table = ({ style, children, ...props }: { style?: any; children: React.ReactNode; [key: string]: any }) => {
  return (
    <View style={[styles.container, style]} {...props}>
      <ScrollView horizontal showsHorizontalScrollIndicator={true}>
        <View style={styles.table}>
          {children}
        </View>
      </ScrollView>
    </View>
  );
};

const TableHeader = ({ style, ...props }: { style?: any; [key: string]: any }) => (
  <View style={[styles.header, style]} {...props} />
);

const TableBody = ({ style, ...props }: { style?: any; [key: string]: any }) => (
  <View style={[styles.body, style]} {...props} />
);

const TableFooter = ({ style, ...props }: { style?: any; [key: string]: any }) => (
  <View style={[styles.footer, style]} {...props} />
);

const TableRow = ({ style, ...props }: { style?: any; [key: string]: any }) => (
  <View style={[styles.row, style]} {...props} />
);

const TableHead = ({ style, children, ...props }: { style?: any; children?: React.ReactNode; [key: string]: any }) => (
  <View style={[styles.head, style]} {...props}>
    {typeof children === 'string' ? (
      <Text style={styles.headText}>{children}</Text>
    ) : (
      children
    )}
  </View>
);

const TableCell = ({ style, children, ...props }: { style?: any; children?: React.ReactNode; [key: string]: any }) => (
  <View style={[styles.cell, style]} {...props}>
    {typeof children === 'string' || typeof children === 'number' ? (
      <Text style={styles.cellText}>{children}</Text>
    ) : (
      children
    )}
  </View>
);

const TableCaption = ({ style, children, ...props }: { style?: any; children?: React.ReactNode; [key: string]: any }) => (
  <View style={[styles.caption, style]} {...props}>
    {typeof children === 'string' ? (
      <Text style={styles.captionText}>{children}</Text>
    ) : (
      children
    )}
  </View>
);

const styles = StyleSheet.create({
  container: {
    width: '100%',
    overflow: 'hidden',
  },
  table: {
    width: '100%',
    minWidth: '100%',
  },
  header: {
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  body: {
    // 
  },
  footer: {
    borderTopWidth: 1,
    backgroundColor: '#f8fafc',
    borderTopColor: '#e2e8f0',
  },
  row: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    paddingVertical: 8,
    alignItems: 'center',
  },
  head: {
    flex: 1,
    paddingHorizontal: 8,
    justifyContent: 'center',
    minWidth: 100, // Default min width to ensure horizontal scroll works if many columns
  },
  headText: {
    fontWeight: '600',
    color: '#64748b',
    fontSize: 14,
    textAlign: 'left',
  },
  cell: {
    flex: 1,
    paddingHorizontal: 8,
    justifyContent: 'center',
    minWidth: 100, // Default min width
  },
  cellText: {
    fontSize: 14,
    color: '#0f172a',
  },
  caption: {
    marginTop: 16,
    marginBottom: 16,
    alignItems: 'center',
  },
  captionText: {
    fontSize: 14,
    color: '#64748b',
  },
});

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
};
