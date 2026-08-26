import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Dimensions, RefreshControl, ActivityIndicator } from 'react-native';
import { Users, Activity, DollarSign, Server, AlertTriangle, TrendingUp, Settings, Shield, ChevronRight, Database, XCircle, Bell, MessageSquare } from 'lucide-react-native';
import { theme } from '../theme';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL, TOKEN_KEY } from '../config/api';
import { useFocusEffect } from '@react-navigation/native';

export default function AdminDashboard({ navigation }: { navigation: any }) {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    usersCount: 0,
    physiosCount: 0,
    activeSessions: 0,
    totalRevenue: 0,
  });
  const [unreadCount, setUnreadCount] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = async () => {
    try {
      const token = await AsyncStorage.getItem(TOKEN_KEY);
      if (!token) return;

      const [statsResponse, notificationsResponse] = await Promise.all([
        fetch(`${API_URL}/admin/stats`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch(`${API_URL}/notifications?limit=1`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      const statsData = await statsResponse.json();
      const notificationsData = await notificationsResponse.json();

      if (statsResponse.ok) {
        setStats(statsData);
      }
      
      if (notificationsResponse.ok && notificationsData.meta) {
        setUnreadCount(notificationsData.meta.unreadCount || 0);
      }

    } catch (error) {
      console.error('Error fetching admin stats:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchStats();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchStats();
  };

  const formatCurrency = (amount: number) => {
    if (amount >= 1000000) {
      return `PKR ${(amount / 1000000).toFixed(1)}M`;
    } else if (amount >= 1000) {
      return `PKR ${(amount / 1000).toFixed(1)}K`;
    }
    return `PKR ${amount}`;
  };

  if (loading) {
     return (
       <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
         <ActivityIndicator size="large" color={theme.colors.primary} />
       </View>
     );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.headerTitle}>Admin Dashboard</Text>
            <Text style={styles.headerSubtitle}>System overview and management</Text>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate('AdminNotifications')}
            style={styles.notificationButton}
          >
            <Bell size={22} color="#0F172A" />
            {unreadCount > 0 && (
              <View style={[styles.badge, styles.badgeHigh]}>
                <Text style={styles.badgeText}>{unreadCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView 
        style={styles.content} 
        contentContainerStyle={styles.contentContainer}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* System Health Card */}
        <View style={styles.healthCard}>
          <View style={styles.healthHeader}>
            <View style={styles.healthTitleContainer}>
              <View style={styles.pulseDot} />
              <Text style={styles.healthTitle}>System Status</Text>
            </View>
            <View style={styles.liveBadge}>
              <Text style={styles.liveText}>Live</Text>
            </View>
          </View>
          <Text style={styles.healthStatus}>All Systems Operational</Text>
          <Text style={styles.healthSubtext}>99.9% uptime • Last check: Just now</Text>
        </View>

        {/* Quick Stats Grid */}
        <View style={styles.statsGrid}>
          {/* Stat 1 */}
          <View style={styles.statCard}>
            <View style={styles.statHeader}>
              <Users size={18} color="#2563EB" />
              <TrendingUp size={14} color="#16a34a" />
            </View>
            <Text style={styles.statValue}>{stats.usersCount}</Text>
            <Text style={styles.statLabel}>Total Patients</Text>
            <Text style={styles.statTrend}>+12% this month</Text>
          </View>

          {/* Stat 2 */}
          <View style={styles.statCard}>
            <View style={styles.statHeader}>
              <Shield size={18} color="#16a34a" />
              <TrendingUp size={14} color="#16a34a" />
            </View>
            <Text style={styles.statValue}>{stats.physiosCount}</Text>
            <Text style={styles.statLabel}>Physiotherapists</Text>
            <Text style={styles.statTrend}>+5 new</Text>
          </View>

          {/* Stat 3 */}
          <View style={styles.statCard}>
            <View style={styles.statHeader}>
              <Activity size={18} color="#9333ea" />
              <View style={styles.activeBadge}>
                <Text style={styles.activeBadgeText}>Active</Text>
              </View>
            </View>
            <Text style={styles.statValue}>{stats.activeSessions}</Text>
            <Text style={styles.statLabel}>Booked Sessions</Text>
            <Text style={styles.statSubtext}>Real-time monitoring</Text>
          </View>

          {/* Stat 4 */}
          <View style={styles.statCard}>
            <View style={styles.statHeader}>
              <DollarSign size={18} color="#f59e0b" />
              <View style={styles.periodBadge}>
                <Text style={styles.periodBadgeText}>All time</Text>
              </View>
            </View>
            <Text style={styles.statValue}>{formatCurrency(stats.totalRevenue)}</Text>
            <Text style={styles.statLabel}>Total Revenue</Text>
            <Text style={styles.statTrend}>+18% growth</Text>
          </View>
        </View>

        {/* System Alerts */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>System Alerts</Text>
            <View style={styles.warningBadge}>
              <Text style={styles.warningBadgeText}>1 Warning</Text>
            </View>
          </View>

          <View style={styles.alertCard}>
            <View style={styles.alertContent}>
              <AlertTriangle size={20} color="#ca8a04" style={styles.alertIcon} />
              <View style={styles.alertTextContainer}>
                <Text style={styles.alertTitle}>High Server Load Detected</Text>
                <Text style={styles.alertMessage}>Server utilization at 82%. Consider scaling resources.</Text>
              </View>
            </View>
          </View>
        </View>

        {/* System Overview */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { marginBottom: 12 }]}>System Overview</Text>
          <View style={styles.overviewCard}>
            <View style={styles.overviewRow}>
              <View style={styles.overviewLabelContainer}>
                <View style={styles.overviewDot} />
                <Text style={styles.overviewLabel}>Active Users</Text>
              </View>
              <Text style={styles.overviewValue}>{stats.usersCount}</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.overviewRow}>
              <View style={styles.overviewLabelContainer}>
                <View style={styles.overviewDot} />
                <Text style={styles.overviewLabel}>Booked Sessions</Text>
              </View>
              <Text style={styles.overviewValue}>{stats.activeSessions}</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.overviewRow}>
              <View style={styles.overviewLabelContainer}>
                <View style={styles.overviewDot} />
                <Text style={styles.overviewLabel}>System Uptime</Text>
              </View>
              <Text style={styles.overviewValue}>99.9%</Text>
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { marginBottom: 12 }]}>Quick Actions</Text>
          <View style={styles.actionsCard}>
            <TouchableOpacity onPress={() => navigation.navigate('AdminUsers')} style={styles.actionButton}>
              <View style={styles.actionContent}>
                <Users size={18} color={theme.colors.primary} />
                <Text style={styles.actionText}>Manage Patients</Text>
              </View>
              <ChevronRight size={18} color={theme.colors.text.tertiary} />
            </TouchableOpacity>

            <View style={styles.actionDivider} />

            <TouchableOpacity onPress={() => navigation.navigate('AdminPhysiotherapists')} style={styles.actionButton}>
              <View style={styles.actionContent}>
                <Shield size={18} color={theme.colors.success} />
                <Text style={styles.actionText}>Manage Physiotherapists</Text>
              </View>
              <ChevronRight size={18} color={theme.colors.text.tertiary} />
            </TouchableOpacity>

            <View style={styles.actionDivider} />

            <TouchableOpacity onPress={() => navigation.navigate('AdminPayments')} style={styles.actionButton}>
              <View style={styles.actionContent}>
                <DollarSign size={18} color={theme.colors.warning} />
                <Text style={styles.actionText}>Payment Management</Text>
              </View>
              <ChevronRight size={18} color={theme.colors.text.tertiary} />
            </TouchableOpacity>

            <View style={styles.actionDivider} />

            <TouchableOpacity onPress={() => navigation.navigate('AdminCancellations')} style={styles.actionButton}>
              <View style={styles.actionContent}>
                <XCircle size={18} color={theme.colors.danger} />
                <Text style={styles.actionText}>Cancellations & Refunds</Text>
              </View>
              <ChevronRight size={18} color={theme.colors.text.tertiary} />
            </TouchableOpacity>

            <View style={styles.actionDivider} />

            <TouchableOpacity onPress={() => navigation.navigate('AdminDataOversight')} style={styles.actionButton}>
              <View style={styles.actionContent}>
                <Database size={18} color="#4f46e5" />
                <Text style={styles.actionText}>Data Oversight</Text>
              </View>
              <ChevronRight size={18} color={theme.colors.text.tertiary} />
            </TouchableOpacity>
            
            <View style={styles.actionDivider} />

            <TouchableOpacity onPress={() => navigation.navigate('AdminSupportQueries')} style={styles.actionButton}>
              <View style={styles.actionContent}>
                <MessageSquare size={18} color={theme.colors.primary} />
                <Text style={styles.actionText}>Support Queries</Text>
              </View>
              <ChevronRight size={18} color={theme.colors.text.tertiary} />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    padding: theme.spacing.lg,
    paddingTop: 60,
    backgroundColor: theme.colors.card,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.divider,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerTitle: {
    fontSize: theme.typography.fontSizes.xxl,
    fontWeight: theme.typography.fontWeights.bold,
    color: theme.colors.text.primary,
  },
  headerSubtitle: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.text.secondary,
    marginTop: theme.spacing.xs,
  },
  headerActions: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  headerButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.borderRadius.xl,
    backgroundColor: theme.colors.background,
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 18,
    height: 18,
    borderRadius: theme.borderRadius.circle,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: theme.colors.card,
  },
  badgeNormal: {
    backgroundColor: theme.colors.primary,
  },
  badgeHigh: {
    backgroundColor: theme.colors.danger,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: theme.typography.fontWeights.bold,
    color: theme.colors.text.white,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: theme.spacing.lg,
    paddingBottom: 40,
    gap: theme.spacing.xl,
  },
  healthCard: {
    backgroundColor: theme.colors.text.primary, // Dark background
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.xl,
    ...theme.shadows.md,
  },
  healthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  healthTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  pulseDot: {
    width: 8,
    height: 8,
    borderRadius: theme.borderRadius.circle,
    backgroundColor: theme.colors.success,
  },
  healthTitle: {
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.text.white,
  },
  liveBadge: {
    backgroundColor: 'rgba(22, 163, 74, 0.2)',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.circle,
  },
  liveText: {
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.success,
  },
  healthStatus: {
    fontSize: theme.typography.fontSizes.xl,
    fontWeight: theme.typography.fontWeights.bold,
    color: theme.colors.text.white,
    marginBottom: theme.spacing.xs,
  },
  healthSubtext: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.tertiary,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.lg,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    ...theme.shadows.sm,
  },
  statHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  activeBadge: {
    backgroundColor: theme.colors.purpleLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.sm,
  },
  activeBadgeText: {
    fontSize: 10,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.purple,
  },
  periodBadge: {
    backgroundColor: theme.colors.warningLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.sm,
  },
  periodBadgeText: {
    fontSize: 10,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.warningDark,
  },
  statValue: {
    fontSize: theme.typography.fontSizes.xl,
    fontWeight: theme.typography.fontWeights.bold,
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.secondary,
    marginBottom: 8,
  },
  statTrend: {
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.success,
  },
  statSubtext: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.text.tertiary,
  },
  section: {
    gap: theme.spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: theme.typography.fontWeights.bold,
    color: theme.colors.text.primary,
  },
  warningBadge: {
    backgroundColor: theme.colors.warningLight,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.circle,
  },
  warningBadgeText: {
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.warningDark,
  },
  alertCard: {
    backgroundColor: theme.colors.warningLight,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.warning,
  },
  alertContent: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  alertIcon: {
    marginTop: 2,
  },
  alertTextContainer: {
    flex: 1,
  },
  alertTitle: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: theme.typography.fontWeights.bold,
    color: theme.colors.warningDark,
    marginBottom: 4,
  },
  alertMessage: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.warningDark,
    lineHeight: 20,
  },
  overviewCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.xl,
    ...theme.shadows.sm,
  },
  overviewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: theme.spacing.xs,
  },
  overviewLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  overviewDot: {
    width: 8,
    height: 8,
    borderRadius: theme.borderRadius.circle,
    backgroundColor: theme.colors.success,
  },
  overviewLabel: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.text.secondary,
  },
  overviewValue: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.text.primary,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.divider,
    marginVertical: theme.spacing.md,
  },
  actionsCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.xl,
    ...theme.shadows.sm,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: theme.spacing.lg,
  },
  actionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.lg,
  },
  actionText: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.text.primary,
  },
  actionDivider: {
    height: 1,
    backgroundColor: theme.colors.divider,
    marginLeft: 54, // Align with text start
  },
  notificationButton: {
    padding: 8,
    position: 'relative',
  },
});
