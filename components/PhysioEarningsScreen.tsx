import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Platform, StatusBar, ActivityIndicator, Alert } from 'react-native';
import { ArrowLeft, DollarSign, TrendingUp, Calendar, Download, Filter, ChevronDown, RefreshCcw } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiClient } from '../services/apiClient';
import { theme } from '../theme';

interface PhysioEarningsScreenProps {
  onBack: () => void;
}

interface EarningStats {
  total: number;
  sessions: number;
  rate: number;
}

interface Transaction {
  id: string;
  patient: string;
  date: string;
  time: string;
  type: string;
  amount: number;
  status: 'completed' | 'pending';
}

export default function PhysioEarningsScreen({ onBack }: PhysioEarningsScreenProps) {
  const [timeFilter, setTimeFilter] = useState<'week' | 'month' | 'year'>('month');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState<{ [key: string]: EarningStats }>({
    week: { total: 0, sessions: 0, rate: 0 },
    month: { total: 0, sessions: 0, rate: 0 },
    year: { total: 0, sessions: 0, rate: 0 },
  });
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const fetchEarnings = async (isRefreshing = false) => {
    try {
      if (isRefreshing) setRefreshing(true);
      else setLoading(true);

      const data = await apiClient.get('/physio/earnings');
      setStats(data.stats);
      setTransactions(data.transactions);
    } catch (error: any) {
      console.error('Error fetching earnings:', error);
      Alert.alert('Error', 'Failed to load earnings data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchEarnings();
  }, []);

  const currentEarnings = stats[timeFilter];

  if (loading && !refreshing) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#16A34A" />
          <Text style={styles.loadingText}>Loading earnings...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <ArrowLeft size={20} color="#0F172A" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Earnings</Text>
          <Text style={styles.headerSubtitle}>Track your income</Text>
        </View>
        <TouchableOpacity 
          style={styles.downloadButton}
          onPress={() => fetchEarnings(true)}
          disabled={refreshing}
        >
          <RefreshCcw size={18} color="#64748B" style={refreshing ? styles.rotating : {}} />
        </TouchableOpacity>
      </View>

      {/* Time Filter */}
      <View style={styles.filterContainer}>
        <View style={styles.filterTabs}>
          <TouchableOpacity
            onPress={() => setTimeFilter('week')}
            style={[
              styles.filterTab,
              timeFilter === 'week' ? styles.filterTabActive : styles.filterTabInactive
            ]}
          >
            <Text style={[
              styles.filterTabText,
              timeFilter === 'week' ? styles.filterTabTextActive : styles.filterTabTextInactive
            ]}>This Week</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setTimeFilter('month')}
            style={[
              styles.filterTab,
              timeFilter === 'month' ? styles.filterTabActive : styles.filterTabInactive
            ]}
          >
            <Text style={[
              styles.filterTabText,
              timeFilter === 'month' ? styles.filterTabTextActive : styles.filterTabTextInactive
            ]}>This Month</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setTimeFilter('year')}
            style={[
              styles.filterTab,
              timeFilter === 'year' ? styles.filterTabActive : styles.filterTabInactive
            ]}
          >
            <Text style={[
              styles.filterTabText,
              timeFilter === 'year' ? styles.filterTabTextActive : styles.filterTabTextInactive
            ]}>This Year</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        {/* Earnings Summary */}
        <LinearGradient
          colors={['#16A34A', '#15803D']}
          style={styles.summaryCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.summaryContent}>
            <Text style={styles.summaryLabel}>Total Earnings</Text>
            <Text style={styles.summaryValue}>PKR {currentEarnings.total.toLocaleString()}</Text>
            <View style={styles.trendContainer}>
              <TrendingUp size={14} color="#FFFFFF" />
              <Text style={styles.trendText}>+12.5% from last {timeFilter}</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Quick Stats */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{currentEarnings.sessions}</Text>
            <Text style={styles.statLabel}>Sessions</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>PKR {currentEarnings.rate.toLocaleString()}</Text>
            <Text style={styles.statLabel}>Avg. Rate</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, styles.textGreen]}>
              PKR {Math.round(currentEarnings.total * 0.15).toLocaleString()}
            </Text>
            <Text style={styles.statLabel}>Commission</Text>
          </View>
        </View>

        {/* Transactions */}
        <View style={styles.transactionsSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Transactions</Text>
            <TouchableOpacity style={styles.filterButton}>
              <Filter size={14} color="#16A34A" />
              <Text style={styles.filterButtonText}>Filter</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.transactionsList}>
            {transactions.length === 0 ? (
              <View style={styles.emptyState}>
                <DollarSign size={48} color="#CBD5E1" />
                <Text style={styles.emptyText}>No real transactions found</Text>
              </View>
            ) : (
              transactions.map((transaction) => (
                <View
                  key={transaction.id}
                  style={styles.transactionCard}
                >
                  <View style={styles.transactionTop}>
                    <View>
                      <Text style={styles.patientName}>{transaction.patient}</Text>
                      <Text style={styles.transactionType}>{transaction.type}</Text>
                    </View>
                    <View style={styles.amountContainer}>
                      <Text style={styles.amountText}>
                        PKR {transaction.amount.toLocaleString()}
                      </Text>
                      <View
                        style={[
                          styles.statusBadge,
                          transaction.status === 'completed' ? styles.statusSuccess : styles.statusPending
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusText,
                            transaction.status === 'completed' ? styles.statusTextSuccess : styles.statusTextPending
                          ]}
                        >
                          {transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)}
                        </Text>
                      </View>
                    </View>
                  </View>
                  <View style={styles.transactionBottom}>
                    <View style={styles.dateContainer}>
                      <Calendar size={12} color="#94A3B8" />
                      <Text style={styles.dateText}>{transaction.date} at {transaction.time}</Text>
                    </View>
                  </View>
                </View>
              ))
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 14,
    color: '#64748B',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  backButton: {
    padding: 4,
    marginRight: 12,
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#64748B',
  },
  downloadButton: {
    padding: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 20,
  },
  rotating: {
    // Placeholder for animation
  },
  filterContainer: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  filterTabs: {
    flexDirection: 'row',
    gap: 8,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
  },
  filterTabActive: {
    backgroundColor: '#16A34A',
  },
  filterTabInactive: {
    backgroundColor: '#F8FAFC',
  },
  filterTabText: {
    fontSize: 13,
    fontWeight: '500',
  },
  filterTabTextActive: {
    color: '#FFFFFF',
  },
  filterTabTextInactive: {
    color: '#64748B',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 96,
    gap: 16,
  },
  summaryCard: {
    borderRadius: 16,
    padding: 20,
  },
  summaryContent: {
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  trendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  trendText: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    color: '#64748B',
  },
  textGreen: {
    color: '#16A34A',
  },
  transactionsSection: {
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  filterButtonText: {
    fontSize: 13,
    color: '#16A34A',
    fontWeight: '500',
  },
  transactionsList: {
    gap: 8,
  },
  transactionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  transactionTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  patientName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#0F172A',
    marginBottom: 2,
  },
  transactionType: {
    fontSize: 12,
    color: '#64748B',
  },
  amountContainer: {
    alignItems: 'flex-end',
  },
  amountText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#16A34A',
    marginBottom: 4,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 100,
  },
  statusSuccess: {
    backgroundColor: '#DCFCE7',
  },
  statusPending: {
    backgroundColor: '#FEF9C3',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '500',
  },
  statusTextSuccess: {
    color: '#15803D',
  },
  statusTextPending: {
    color: '#A16207',
  },
  transactionBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dateText: {
    fontSize: 12,
    color: '#94A3B8',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    gap: 12,
  },
  emptyText: {
    fontSize: 14,
    color: '#94A3B8',
  },
});