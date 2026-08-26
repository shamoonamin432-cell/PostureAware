import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView, Platform, StatusBar, ActivityIndicator } from 'react-native';
import { ChevronLeft, TrendingUp, TrendingDown, Download, Calendar, Award, AlertCircle } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import { API_URL } from '../config/api';

interface HealthReportScreenProps {
  onBack: () => void;
  onExport: () => void;
}

export default function HealthReportScreen({ onBack, onExport }: HealthReportScreenProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'year'>('week');
  const [loading, setLoading] = useState(true);
  const [reportData, setReportData] = useState<any>(null);
  const [latestPosture, setLatestPosture] = useState('Unknown');

  // Fetch real report data from API
  const fetchReportData = useCallback(async () => {
    try {
      setLoading(true);
      // Fetch latest posture
      const latestResponse = await fetch(`${API_URL}/sensor-data/latest`);
      if (latestResponse.ok) {
        const result = await latestResponse.json();
        if (result.success && result.data) {
          setLatestPosture(result.data.posture || 'Unknown');
        }
      }

      // Fetch history for selected period
      const historyResponse = await fetch(`${API_URL}/sensor-data/history?period=${selectedPeriod}`);
      if (historyResponse.ok) {
        const historyResult = await historyResponse.json();
        if (historyResult.success && historyResult.data) {
          setReportData({ [selectedPeriod]: historyResult.data });
        }
      }
      setLoading(false);
    } catch (error) {
      console.error('Error fetching report data:', error);
      setLoading(false);
    }
  }, [selectedPeriod]);

  // Initial load and when period changes
  useFocusEffect(
    useCallback(() => {
      fetchReportData();
    }, [fetchReportData])
  );

  // If no data, show loading or fallback
  const currentData = reportData?.[selectedPeriod] || null;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <ChevronLeft size={24} color="#2563EB" />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <Text style={styles.headerTitle}>Health Report</Text>
            <Text style={styles.headerSubtitle}>Your posture health summary</Text>
          </View>
          <TouchableOpacity
            onPress={onExport}
            style={styles.exportButton}
          >
            <Download size={20} color="#2563EB" />
          </TouchableOpacity>
        </View>

        {/* Main Content */}
        <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
          {/* Loading Indicator */}
          {loading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#2563EB" />
              <Text style={styles.loadingText}>Loading report data...</Text>
            </View>
          )}

          {/* Current Posture Badge */}
          {!loading && (
            <View style={styles.postureBadge}>
              <Text style={styles.postureBadgeLabel}>Current Posture:</Text>
              <Text style={[styles.postureBadgeValue, 
                latestPosture === 'Ideal' ? { color: '#22c55e' } : 
                latestPosture === 'Left' || latestPosture === 'Right' ? { color: '#EAB308' } : 
                { color: '#EF4444' }]}>
                {latestPosture}
              </Text>
            </View>
          )}
          {/* Period Selector */}
          {!loading && (
            <View style={styles.periodSelector}>
              <TouchableOpacity
                onPress={() => setSelectedPeriod('week')}
                style={[
                  styles.periodButton,
                  selectedPeriod === 'week' ? styles.periodButtonActive : styles.periodButtonInactive
                ]}
              >
                <Text style={[
                  styles.periodButtonText,
                  selectedPeriod === 'week' ? styles.periodButtonTextActive : styles.periodButtonTextInactive
                ]}>
                  This Week
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setSelectedPeriod('month')}
                style={[
                  styles.periodButton,
                  selectedPeriod === 'month' ? styles.periodButtonActive : styles.periodButtonInactive
                ]}
              >
                <Text style={[
                  styles.periodButtonText,
                  selectedPeriod === 'month' ? styles.periodButtonTextActive : styles.periodButtonTextInactive
                ]}>
                  This Month
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setSelectedPeriod('year')}
                style={[
                  styles.periodButton,
                  selectedPeriod === 'year' ? styles.periodButtonActive : styles.periodButtonInactive
                ]}
              >
                <Text style={[
                  styles.periodButtonText,
                  selectedPeriod === 'year' ? styles.periodButtonTextActive : styles.periodButtonTextInactive
                ]}>
                  This Year
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Show data if available */}
          {!loading && currentData && (
            <>
              {/* Overall Score Card */}
              <LinearGradient
                colors={['#2563EB', '#1d4ed8']}
                style={styles.scoreCard}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <View style={styles.scoreHeader}>
                  <View>
                    <Text style={styles.scoreLabel}>Overall Posture Score</Text>
                    <Text style={styles.scoreValue}>{currentData.score}%</Text>
                  </View>
                  <Award size={48} color="rgba(255, 255, 255, 0.8)" />
                </View>
                <View style={styles.scoreFooter}>
                  {currentData.trendDirection === 'up' ? (
                    <TrendingUp size={16} color="white" />
                  ) : (
                    <TrendingDown size={16} color="white" />
                  )}
                  <Text style={styles.scoreFooterText}>{currentData.trend} improvement from last {selectedPeriod}</Text>
                </View>
              </LinearGradient>

              {/* Key Metrics */}
              <View style={styles.metricsGrid}>
                <View style={styles.metricCard}>
                  <Text style={styles.metricLabel}>Average Daily Score</Text>
                  <Text style={styles.metricValue}>{currentData.dailyAverage}</Text>
                  <View style={styles.metricTrend}>
                    <TrendingUp size={14} color="#16A34A" />
                    <Text style={styles.metricTrendText}>{currentData.dailyTrend}</Text>
                  </View>
                </View>

                <View style={styles.metricCard}>
                  <Text style={styles.metricLabel}>Good Posture Time</Text>
                  <Text style={styles.metricValue}>{currentData.goodPostureTime}</Text>
                  <Text style={styles.metricSubtext}>Per day average</Text>
                </View>

                <View style={styles.metricCard}>
                  <Text style={styles.metricLabel}>Alerts Triggered</Text>
                  <Text style={styles.metricValue}>{currentData.alerts}</Text>
                  <View style={styles.metricTrend}>
                    <TrendingDown size={14} color="#16A34A" />
                    <Text style={styles.metricTrendText}>{currentData.alertsTrend}</Text>
                  </View>
                </View>

                <View style={styles.metricCard}>
                  <Text style={styles.metricLabel}>Active Days</Text>
                  <Text style={styles.metricValue}>{currentData.activeDays}</Text>
                  <Text style={styles.metricSubtext}>{currentData.activeDaysSubtext}</Text>
                </View>
              </View>

              {/* Posture Breakdown */}
              <View style={styles.breakdownCard}>
                <Text style={styles.sectionTitle}>Posture Breakdown</Text>
                <View style={styles.breakdownList}>
                  <View>
                    <View style={styles.breakdownRow}>
                      <Text style={styles.breakdownLabel}>Excellent Posture</Text>
                      <Text style={styles.breakdownValue}>{currentData.breakdown.excellent}%</Text>
                    </View>
                    <View style={styles.progressBarBg}>
                      <View style={[styles.progressBarFill, { width: `${Math.min(100, currentData.breakdown.excellent)}%`, backgroundColor: '#22c55e' }]} />
                    </View>
                  </View>

                  <View>
                    <View style={styles.breakdownRow}>
                      <Text style={styles.breakdownLabel}>Good Posture</Text>
                      <Text style={styles.breakdownValue}>{currentData.breakdown.good}%</Text>
                    </View>
                    <View style={styles.progressBarBg}>
                      <View style={[styles.progressBarFill, { width: `${Math.min(100, currentData.breakdown.good)}%`, backgroundColor: '#2563EB' }]} />
                    </View>
                  </View>

                  <View>
                    <View style={styles.breakdownRow}>
                      <Text style={styles.breakdownLabel}>Fair Posture</Text>
                      <Text style={styles.breakdownValue}>{currentData.breakdown.fair}%</Text>
                    </View>
                    <View style={styles.progressBarBg}>
                      <View style={[styles.progressBarFill, { width: `${Math.min(100, currentData.breakdown.fair)}%`, backgroundColor: '#EAB308' }]} />
                    </View>
                  </View>

                  <View>
                    <View style={styles.breakdownRow}>
                      <Text style={styles.breakdownLabel}>Poor Posture</Text>
                      <Text style={styles.breakdownValue}>{currentData.breakdown.poor}%</Text>
                    </View>
                    <View style={styles.progressBarBg}>
                      <View style={[styles.progressBarFill, { width: `${Math.min(100, currentData.breakdown.poor)}%`, backgroundColor: '#EF4444' }]} />
                    </View>
                  </View>
                </View>
              </View>

              {/* Peak Performance Hours */}
              <View style={styles.performanceCard}>
                <Text style={styles.sectionTitle}>Peak Performance Hours</Text>
                <View style={styles.performanceList}>
                  {currentData.peakHours.map((item, index) => (
                    <View key={index} style={styles.performanceItem}>
                      <View style={[styles.timeIcon, { backgroundColor: item.colorBg }]}>
                        <Text style={[styles.timeText, { color: item.colorText }]}>{item.time}</Text>
                      </View>
                      <View style={styles.performanceDetails}>
                        <Text style={styles.performanceLabel}>{item.label}</Text>
                        <Text style={styles.performanceSubtext}>Average score: {item.score}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>

              {/* Recommendations */}
              <View style={styles.recommendationsCard}>
                <View style={styles.recommendationsHeader}>
                  <AlertCircle size={20} color="#D97706" />
                  <View style={styles.recommendationsContent}>
                    <Text style={styles.recommendationsTitle}>Recommendations</Text>
                    <View style={styles.recommendationsList}>
                      {currentData.recommendations.map((rec, index) => (
                        <Text key={index} style={styles.recommendationItem}>• {rec}</Text>
                      ))}
                    </View>
                  </View>
                </View>
              </View>

              {/* Report Generated Date */}
              <View style={styles.footer}>
                <Calendar size={14} color="#94A3B8" />
                <Text style={styles.footerText}>Report generated on {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</Text>
              </View>
            </>
          )}

          {/* No Data Placeholder */}
          {!loading && !currentData && (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>No posture history available yet. Start using the chair to collect data!</Text>
            </View>
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    gap: 16,
  },
  loadingText: {
    fontSize: 14,
    color: '#64748B',
  },
  postureBadge: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  postureBadgeLabel: {
    fontSize: 14,
    color: '#64748B',
  },
  postureBadgeValue: {
    fontSize: 18,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    gap: 12,
  },
  backButton: {
    padding: 4,
  },
  headerTitleContainer: {
    flex: 1,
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
  exportButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 96,
    gap: 16,
  },
  periodSelector: {
    flexDirection: 'row',
    gap: 8,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  periodButtonActive: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  periodButtonInactive: {
    backgroundColor: 'white',
    borderColor: '#E2E8F0',
  },
  periodButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  periodButtonTextActive: {
    color: 'white',
  },
  periodButtonTextInactive: {
    color: '#64748B',
  },
  scoreCard: {
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  scoreHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  scoreLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  scoreValue: {
    fontSize: 36,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 4,
  },
  scoreFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  scoreFooterText: {
    fontSize: 13,
    color: 'white',
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  metricCard: {
    width: '48%',
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  metricLabel: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: '600',
    color: '#0F172A',
  },
  metricTrend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
  },
  metricTrendText: {
    fontSize: 12,
    color: '#16A34A',
  },
  metricSubtext: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 8,
  },
  breakdownCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 16,
  },
  breakdownList: {
    gap: 12,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  breakdownLabel: {
    fontSize: 13,
    color: '#0F172A',
  },
  breakdownValue: {
    fontSize: 13,
    color: '#64748B',
  },
  progressBarBg: {
    height: 8,
    backgroundColor: '#F3F4F6',
    borderRadius: 9999,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 9999,
  },
  performanceCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  performanceList: {
    gap: 8,
  },
  performanceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  timeIcon: {
    width: 48,
    height: 48,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeText: {
    fontSize: 16,
    fontWeight: '600',
  },
  performanceDetails: {
    flex: 1,
  },
  performanceLabel: {
    fontSize: 14,
    color: '#0F172A',
  },
  performanceSubtext: {
    fontSize: 12,
    color: '#64748B',
  },
  recommendationsCard: {
    backgroundColor: '#FFFBEB',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  recommendationsHeader: {
    flexDirection: 'row',
    gap: 12,
  },
  recommendationsContent: {
    flex: 1,
  },
  recommendationsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 8,
  },
  recommendationsList: {
    gap: 6,
  },
  recommendationItem: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 18,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 8,
  },
  footerText: {
    fontSize: 12,
    color: '#94A3B8',
  },
});
