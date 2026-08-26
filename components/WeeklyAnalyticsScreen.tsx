import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView } from 'react-native';
import { Calendar, TrendingUp } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface WeeklyAnalyticsScreenProps {
  onBack: () => void;
}

const dailyScores = [
  { day: 'Mon', score: 75 },
  { day: 'Tue', score: 82 },
  { day: 'Wed', score: 78 },
  { day: 'Thu', score: 85 },
  { day: 'Fri', score: 88 },
  { day: 'Sat', score: 90 },
  { day: 'Sun', score: 83 },
];

export default function WeeklyAnalyticsScreen({ onBack }: WeeklyAnalyticsScreenProps) {
  const maxScore = 100;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.headerTitleContainer}>
            <Calendar size={18} color="#2563EB" />
            <Text style={styles.headerTitle}>Weekly Analytics</Text>
          </TouchableOpacity>
          <Text style={styles.headerSubtitle}>Dec 13 - Dec 19, 2025</Text>
        </View>

        <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
          {/* Weekly Average Card */}
          <LinearGradient
            colors={['#2563EB', '#1d4ed8']}
            style={styles.summaryCard}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.summaryLabel}>Weekly Average Score</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryValue}>83%</Text>
              <View style={styles.trendBadge}>
                <TrendingUp size={14} color="#2563EB" />
                <Text style={styles.trendText}>+12%</Text>
              </View>
            </View>
            <Text style={styles.summarySubtext}>Great progress this week!</Text>
          </LinearGradient>

          {/* Daily Scores Chart */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Daily Scores</Text>
            <View style={styles.chartContainer}>
              {dailyScores.map((item, index) => (
                <View key={index} style={styles.barGroup}>
                  <View style={styles.barWrapper}>
                    <View 
                      style={[
                        styles.bar, 
                        { 
                          height: (item.score / maxScore) * 150,
                          backgroundColor: '#2563EB'
                        }
                      ]} 
                    />
                  </View>
                  <Text style={styles.barLabel}>{item.day}</Text>
                </View>
              ))}
              
              {/* Grid Lines */}
              <View style={[styles.gridLine, { bottom: 0 }]} />
              <View style={[styles.gridLine, { bottom: 37.5 }]} />
              <View style={[styles.gridLine, { bottom: 75 }]} />
              <View style={[styles.gridLine, { bottom: 112.5 }]} />
              <View style={[styles.gridLine, { bottom: 150 }]} />
            </View>
          </View>

          {/* Stats Cards */}
          <View style={styles.statsGrid}>
            <View style={styles.statsCard}>
              <Text style={styles.statsLabel}>Best Day</Text>
              <Text style={[styles.statsValue, { color: '#2563EB' }]}>Saturday</Text>
              <Text style={styles.statsSubValue}>90%</Text>
            </View>
            <View style={styles.statsCard}>
              <Text style={styles.statsLabel}>Total Hours</Text>
              <Text style={styles.statsValue}>42.5h</Text>
              <Text style={styles.statsSubValue}>tracked</Text>
            </View>
          </View>

          {/* Weekly Insights */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Weekly Insights</Text>
            <View style={styles.insightItem}>
              <View style={styles.insightDot} />
              <View>
                <Text style={styles.insightTitle}>
                  Posture improved by 12% this week
                </Text>
                <Text style={styles.insightDescription}>
                  Keep up the great work!
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1E293B', // Using dark text for title to match design, though icon is blue
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#64748B',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  summaryCard: {
    borderRadius: 20,
    padding: 24,
    marginBottom: 16,
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  summaryLabel: {
    fontSize: 15,
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  summaryValue: {
    fontSize: 36,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  trendText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2563EB',
  },
  summarySubtext: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 16,
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 180,
    paddingBottom: 20,
    position: 'relative',
  },
  barGroup: {
    alignItems: 'center',
    flex: 1,
    zIndex: 10,
  },
  barWrapper: {
    height: 150,
    justifyContent: 'flex-end',
    width: '100%',
    alignItems: 'center',
  },
  bar: {
    width: 20, // Wider bars for bar chart
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  barLabel: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 8,
  },
  gridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: '#F1F5F9',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statsCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  statsLabel: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 8,
  },
  statsValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 2,
  },
  statsSubValue: {
    fontSize: 16,
    color: '#0F172A', // For percentage
  },
  insightItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  insightDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#22C55E',
    marginTop: 6,
  },
  insightTitle: {
    fontSize: 14,
    color: '#0F172A',
    marginBottom: 2,
  },
  insightDescription: {
    fontSize: 13,
    color: '#64748B',
  },
});
