import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import { ArrowLeft, Calendar, TrendingUp, TrendingDown, AlertCircle, ChevronRight } from 'lucide-react-native';
import { theme } from '../theme';

interface PostureAnalyticsScreenProps {
  onBack: () => void;
  navigation: any;
}

// Daily data (last 7 days)
const dailyData = [
  { day: 'Mon', score: 75, alerts: 5, goodPostureHours: 5.2 },
  { day: 'Tue', score: 82, alerts: 3, goodPostureHours: 6.1 },
  { day: 'Wed', score: 78, alerts: 4, goodPostureHours: 5.8 },
  { day: 'Thu', score: 85, alerts: 2, goodPostureHours: 6.5 },
  { day: 'Fri', score: 88, alerts: 1, goodPostureHours: 7.0 },
  { day: 'Sat', score: 90, alerts: 1, goodPostureHours: 7.5 },
  { day: 'Sun', score: 83, alerts: 3, goodPostureHours: 6.3 },
];

// Weekly data (last 8 weeks)
const weeklyData = [
  { week: 'W1', score: 72, alerts: 28 },
  { week: 'W2', score: 75, alerts: 24 },
  { week: 'W3', score: 78, alerts: 20 },
  { week: 'W4', score: 76, alerts: 22 },
  { week: 'W5', score: 80, alerts: 18 },
  { week: 'W6', score: 82, alerts: 15 },
  { week: 'W7', score: 79, alerts: 19 },
  { week: 'W8', score: 83, alerts: 14 },
];

// Monthly data (last 6 months)
const monthlyData = [
  { month: 'Aug', score: 70, alerts: 98 },
  { month: 'Sep', score: 74, alerts: 85 },
  { month: 'Oct', score: 76, alerts: 78 },
  { month: 'Nov', score: 79, alerts: 68 },
  { month: 'Dec', score: 81, alerts: 62 },
  { month: 'Jan', score: 84, alerts: 54 },
];

export default function PostureAnalyticsScreen({ onBack, navigation }: PostureAnalyticsScreenProps) {
  const [activeTab, setActiveTab] = useState<'daily' | 'weekly' | 'monthly'>('daily');

  const getTabData = () => {
    switch (activeTab) {
      case 'daily':
        return dailyData;
      case 'weekly':
        return weeklyData;
      case 'monthly':
        return monthlyData;
    }
  };

  const getAverageScore = () => {
    const data = getTabData();
    const sum = data.reduce((acc: number, item: any) => acc + item.score, 0);
    return Math.round(sum / data.length);
  };

  const getTotalAlerts = () => {
    const data = getTabData();
    return data.reduce((acc: number, item: any) => acc + item.alerts, 0);
  };

  const getImprovement = () => {
    const data = getTabData();
    if (data.length < 2) return 0;
    const firstScore = data[0].score;
    const lastScore = data[data.length - 1].score;
    return Math.round(((lastScore - firstScore) / firstScore) * 100);
  };

  // Simple Chart Component to replace Recharts
  const SimpleChart = ({ data, dataKey, labelKey, color = '#2563EB' }: { data: any[], dataKey: string, labelKey: string, color?: string }) => {
    const maxVal = Math.max(...data.map(d => d[dataKey])) || 100;
    
    return (
      <View style={styles.chartContainer}>
        {data.map((item, index) => {
          const height = (item[dataKey] / maxVal) * 150;
          return (
            <View key={index} style={styles.chartBarWrapper}>
              <View style={styles.barContainer}>
                 <View style={[styles.chartBar, { height, backgroundColor: color }]} />
              </View>
              <Text style={styles.chartLabel}>{item[labelKey]}</Text>
            </View>
          );
        })}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <ArrowLeft size={20} color="#2563EB" />
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Calendar size={18} color="#2563EB" />
          <Text style={styles.headerTitle}>Posture History & Analytics</Text>
        </View>
        <Text style={styles.headerSubtitle}>Track your posture improvements over time</Text>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <View style={styles.tabs}>
          <TouchableOpacity
            onPress={() => setActiveTab('daily')}
            style={[styles.tab, activeTab === 'daily' && styles.activeTab]}
          >
            <Text style={[styles.tabText, activeTab === 'daily' && styles.activeTabText]}>Daily</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setActiveTab('weekly')}
            style={[styles.tab, activeTab === 'weekly' && styles.activeTab]}
          >
            <Text style={[styles.tabText, activeTab === 'weekly' && styles.activeTabText]}>Weekly</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setActiveTab('monthly')}
            style={[styles.tab, activeTab === 'monthly' && styles.activeTab]}
          >
            <Text style={[styles.tabText, activeTab === 'monthly' && styles.activeTabText]}>Monthly</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Main Content */}
      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        {/* Summary Card */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>
            {activeTab === 'daily' && 'Daily Average Score'}
            {activeTab === 'weekly' && 'Weekly Average Score'}
            {activeTab === 'monthly' && 'Monthly Average Score'}
          </Text>
          <View style={styles.scoreRow}>
            <Text style={styles.scoreValue}>{getAverageScore()}%</Text>
            <View style={[
              styles.improvementBadge,
              getImprovement() >= 0 ? styles.improvementPositive : styles.improvementNegative
            ]}>
              {getImprovement() >= 0 ? (
                <TrendingUp size={14} color={getImprovement() >= 0 ? '#15803D' : '#B91C1C'} />
              ) : (
                <TrendingDown size={14} color={getImprovement() >= 0 ? '#15803D' : '#B91C1C'} />
              )}
              <Text style={[
                styles.improvementText,
                getImprovement() >= 0 ? styles.textPositive : styles.textNegative
              ]}>
                {getImprovement() >= 0 ? '+' : ''}{getImprovement()}%
              </Text>
            </View>
          </View>
          <Text style={styles.summarySubtitle}>
            {getImprovement() >= 0 
              ? 'Great progress! Keep it up!' 
              : 'Let\'s work on improving your posture'}
          </Text>
        </View>

        {/* Chart */}
        <View style={styles.chartCard}>
          <Text style={styles.cardTitle}>Posture Quality Trends</Text>
          <SimpleChart 
            data={getTabData()} 
            dataKey="score" 
            labelKey={activeTab === 'daily' ? 'day' : activeTab === 'weekly' ? 'week' : 'month'} 
          />
        </View>

        {/* Alerts Chart/Stats */}
        <View style={styles.chartCard}>
          <Text style={styles.cardTitle}>Total Alerts: {getTotalAlerts()}</Text>
          <SimpleChart 
            data={getTabData()} 
            dataKey="alerts" 
            labelKey={activeTab === 'daily' ? 'day' : activeTab === 'weekly' ? 'week' : 'month'}
            color="#EF4444"
          />
        </View>

        {/* Weekly Detail Link */}
        {activeTab === 'weekly' && (
          <TouchableOpacity 
            style={styles.detailButton}
            onPress={() => navigation.navigate('WeeklyAnalytics')}
          >
            <Text style={styles.detailButtonText}>View Detailed Weekly Report</Text>
            <ChevronRight size={20} color="#FFFFFF" />
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 4,
  },
  backButtonText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#2563EB',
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
    color: '#0F172A',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#64748B',
  },
  tabContainer: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  tabs: {
    flexDirection: 'row',
    gap: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#2563EB',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748B',
  },
  activeTabText: {
    color: '#2563EB',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 80,
    gap: 16,
  },
  summaryCard: {
    backgroundColor: '#2563EB',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  summaryTitle: {
    fontSize: 15,
    color: '#FFFFFF',
    marginBottom: 8,
    opacity: 0.9,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  scoreValue: {
    fontSize: 36,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  improvementBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  improvementPositive: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  improvementNegative: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  improvementText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  textPositive: {
    color: '#FFFFFF',
  },
  textNegative: {
    color: '#FFFFFF',
  },
  summarySubtitle: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  chartCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 16,
  },
  chartContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 180,
    paddingTop: 20,
  },
  detailButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2563EB',
    padding: 16,
    borderRadius: 12,
    gap: 8,
    marginTop: 16,
  },
  detailButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  chartBarWrapper: {
    alignItems: 'center',
    flex: 1,
    gap: 8,
  },
  barContainer: {
    height: 150,
    justifyContent: 'flex-end',
    width: '100%',
    alignItems: 'center',
  },
  chartBar: {
    width: 8,
    borderRadius: 4,
    backgroundColor: '#2563EB',
  },
  chartLabel: {
    fontSize: 11,
    color: '#64748B',
  },
});
