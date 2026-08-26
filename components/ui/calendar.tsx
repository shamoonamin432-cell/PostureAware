"use client";

import * as React from "react";
import { View, Text, TouchableOpacity, StyleSheet, FlatList } from "react-native";
import { ChevronLeft, ChevronRight } from "lucide-react-native";

interface CalendarProps {
  mode?: "single" | "range" | "multiple";
  selected?: Date | Date[] | { from: Date; to: Date } | undefined;
  onSelect?: (date: any) => void;
  style?: any;
}

function Calendar({
  mode = "single",
  selected,
  onSelect,
  style,
  ...props
}: CalendarProps) {
  const [currentMonth, setCurrentMonth] = React.useState(new Date());

  const daysInMonth = new Date(
    currentMonth.getFullYear(),
    currentMonth.getMonth() + 1,
    0
  ).getDate();

  const firstDayOfMonth = new Date(
    currentMonth.getFullYear(),
    currentMonth.getMonth(),
    1
  ).getDay();

  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const blanks = Array.from({ length: firstDayOfMonth }, (_, i) => i);

  const prevMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1)
    );
  };

  const nextMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1)
    );
  };

  const isSelected = (day: number) => {
    const dateToCheck = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth(),
      day
    );
    
    if (selected instanceof Date) {
      return dateToCheck.toDateString() === selected.toDateString();
    }
    // Simple check for now, expand for range/multiple
    return false;
  };

  const handleSelect = (day: number) => {
    if (onSelect) {
      const date = new Date(
        currentMonth.getFullYear(),
        currentMonth.getMonth(),
        day
      );
      onSelect(date);
    }
  };

  return (
    <View style={[styles.container, style]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={prevMonth} style={styles.navButton}>
          <ChevronLeft size={20} color="#000" />
        </TouchableOpacity>
        <Text style={styles.monthTitle}>
          {currentMonth.toLocaleString("default", { month: "long", year: "numeric" })}
        </Text>
        <TouchableOpacity onPress={nextMonth} style={styles.navButton}>
          <ChevronRight size={20} color="#000" />
        </TouchableOpacity>
      </View>
      <View style={styles.grid}>
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
          <Text key={day} style={styles.dayLabel}>
            {day}
          </Text>
        ))}
        {blanks.map((_, i) => (
          <View key={`blank-${i}`} style={styles.dayCell} />
        ))}
        {days.map((day) => (
          <TouchableOpacity
            key={day}
            style={[
              styles.dayCell,
              isSelected(day) && styles.selectedDay,
            ]}
            onPress={() => handleSelect(day)}
          >
            <Text
              style={[
                styles.dayText,
                isSelected(day) && styles.selectedDayText,
              ]}
            >
              {day}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: "white",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  navButton: {
    padding: 8,
  },
  monthTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  dayLabel: {
    width: "14.28%",
    textAlign: "center",
    fontSize: 12,
    color: "#64748b",
    marginBottom: 8,
  },
  dayCell: {
    width: "14.28%",
    aspectRatio: 1,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 4,
  },
  dayText: {
    fontSize: 14,
  },
  selectedDay: {
    backgroundColor: "#0f172a",
  },
  selectedDayText: {
    color: "white",
  },
});

export { Calendar };
