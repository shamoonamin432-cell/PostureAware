import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView, Platform, StatusBar } from 'react-native';
import { Clock, Zap, ChevronRight, AlertCircle, TrendingUp, FileText, Users, Bell, Crown } from 'lucide-react-native';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL, TOKEN_KEY } from '../config/api';
import CircularProgress from './CircularProgress';
import { theme } from '../theme';
import { useSocket } from '../context/SocketContext';

export default function HomeScreen({ navigation }: { navigation: any }) {
  const { socket, isConnected } = useSocket();
  const [unreadCount, setUnreadCount] = useState(0);
  const [todayData, setTodayData] = useState({
    score: 0,
    hoursTracked: '0',
    goodPostureHours: '0'
  });
  const [currentPosture, setCurrentPosture] = useState('Unknown');

  const fetchNotifications = async () => {
    try {
      const token = await AsyncStorage.getItem(TOKEN_KEY);
      if (!token) return;

      const response = await fetch(`${API_URL}/notifications?limit=1`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();

      if (response.ok && data.meta) {
        setUnreadCount(data.meta.unreadCount || 0);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const fetchTodayData = async () => {
    try {
      const response = await fetch(`${API_URL}/sensor-data/today`);
      if (response.ok) {
        const result = await response.json();
        if (result.success && result.data) {
          setTodayData(result.data);
        }
      }
    } catch (error) {
      console.error('Error fetching today data:', error);
    }
  };

  const fetchLatestPosture = async () => {
    try {
      const response = await fetch(`${API_URL}/sensor-data/latest`);
      if (response.ok) {
        const result = await response.json();
        if (result.success && result.data) {
          const posture = result.data.posture || 'Unknown';
          setCurrentPosture(posture);
        }
      }
    } catch (error) {
      console.error('Error fetching latest posture:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchNotifications();
      fetchLatestPosture();
      fetchTodayData();

      // Set up real-time socket listeners
      if (socket) {
        // Listen for new fsr data
        const handleFsrUpdate = (data: any) => {
          if (data.posture) {
            setCurrentPosture(data.posture);
          }
          // Also refresh today data occasionally when we get updates
          fetchTodayData();
        };
        
        // Listen for posture alerts
        const handlePostureAlert = (alert: any) => {
          // Show alert or update UI with the alert info
          console.log('[Posture Alert] Received:', alert);
          // Refresh notifications count to include new posture alert
          fetchNotifications();
        };
        
        socket.on('fsr-update', handleFsrUpdate);
        socket.on('posture-alert', handlePostureAlert);

        return () => {
          socket.off('fsr-update', handleFsrUpdate);
          socket.off('posture-alert', handlePostureAlert);
        };
      }
    }, [socket])
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Track your posture health</Text>
          <TouchableOpacity 
            onPress={() => navigation.navigate('PatientNotifications')}
            style={styles.notificationButton}
          >
            <Bell size={20} color="#0F172A" />
            {unreadCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{unreadCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Main Content */}
        <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
          {/* Score Card - Posture Monitoring */}
          <View style={styles.scoreCard}>
            <View style={styles.scoreHeader}>
              <Text style={styles.scoreTitle}>Today's Posture Score</Text>
              <View style={styles.progressContainer}>
                <CircularProgress value={todayData.score} max={100} />
              </View>
            </View>
            <View style={styles.trendContainer}>
              <TrendingUp size={14} color="#16A34A" />
              <Text style={styles.trendText}>{todayData.score > 80 ? '+5 from yesterday' : '-10 from yesterday'}</Text>
            </View>
          </View>

          {/* Current Posture Display */}
          <View style={styles.currentPostureCard}>
            <Text style={styles.currentPostureLabel}>Current Posture</Text>
            <View style={[
              styles.currentPostureBadge,
              currentPosture === 'Ideal' ? styles.postureIdeal :
              currentPosture === 'Left' || currentPosture === 'Right' ? styles.postureModerate :
              styles.posturePoor
            ]}>
              <Text style={[
                styles.currentPostureValue,
                currentPosture === 'Ideal' ? styles.postureTextIdeal :
                currentPosture === 'Left' || currentPosture === 'Right' ? styles.postureTextModerate :
                styles.postureTextPoor
              ]}>
                {currentPosture}
              </Text>
            </View>
          </View>

          {/* Stats Row */}
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <View style={styles.statHeader}>
                <Clock size={16} color="#2563EB" />
                <Text style={styles.statLabel}>Hours Tracked</Text>
              </View>
              <Text style={styles.statValue}>{todayData.hoursTracked}h</Text>
            </View>
            <View style={styles.statCard}>
              <View style={styles.statHeader}>
                <Zap size={16} color="#16A34A" />
                <Text style={styles.statLabel}>Good Posture</Text>
              </View>
              <Text style={styles.statValue}>{todayData.goodPostureHours}h</Text>
            </View>
          </View>



          {/* Dashboard Menu Items */}
          <View style={styles.menuContainer}>
            {/* Posture History & Analytics */}
            <TouchableOpacity 
              onPress={() => navigation.navigate('PostureHistory')}
              style={styles.menuItem}
            >
              <View style={styles.menuItemLeft}>
                <Clock size={18} color="#64748B" />
                <Text style={styles.menuItemText}>Posture History</Text>
              </View>
              <ChevronRight size={18} color="#94A3B8" />
            </TouchableOpacity>

            {/* Find Physiotherapist */}
            <TouchableOpacity 
              onPress={() => navigation.navigate('FindPhysiotherapist')}
              style={styles.menuItem}
            >
              <View style={styles.menuItemLeft}>
                <Users size={18} color="#64748B" />
                <Text style={styles.menuItemText}>Find Physiotherapist</Text>
              </View>
              <ChevronRight size={18} color="#94A3B8" />
            </TouchableOpacity>
            
            {/* Membership Plans */}
            <TouchableOpacity 
              onPress={() => navigation.navigate('MembershipPlans')}
              style={styles.menuItem}
            >
              <View style={styles.menuItemLeft}>
                <Crown size={18} color="#64748B" />
                <Text style={styles.menuItemText}>Membership Plans</Text>
              </View>
              <ChevronRight size={18} color="#94A3B8" />
            </TouchableOpacity>

            {/* Posture Exercises */}
            <TouchableOpacity 
              onPress={() => navigation.navigate('Exercises')}
              style={styles.menuItem}
            >
              <View style={styles.menuItemLeft}>
                <Zap size={18} color="#64748B" />
                <Text style={styles.menuItemText}>Posture Exercises</Text>
              </View>
              <ChevronRight size={18} color="#94A3B8" />
            </TouchableOpacity>
            
            {/* Reports */}
            <TouchableOpacity 
              onPress={() => navigation.navigate('HealthReport')}
              style={styles.menuItem}
            >
              <View style={styles.menuItemLeft}>
                <FileText size={18} color="#64748B" />
                <Text style={styles.menuItemText}>Health Reports</Text>
              </View>
              <ChevronRight size={18} color="#94A3B8" />
            </TouchableOpacity>
          </View>

          {/* Alert Box */}
          <TouchableOpacity 
            onPress={() => navigation.navigate('BadPosture')}
            style={styles.alertBox}
          >
            <View style={styles.alertContent}>
              <AlertCircle size={18} color="#EA580C" style={styles.alertIcon} />
              <View style={styles.alertTextContainer}>
                <Text style={styles.alertTitle}>3 posture alerts today</Text>
                <Text style={styles.alertLink}>View details</Text>
              </View>
            </View>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.lg,
    paddingBottom: theme.spacing.sm,
  },
  headerTitle: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.text.secondary,
  },
  notificationButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    backgroundColor: 'transparent',
  },
  badge: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 16,
    height: 16,
    backgroundColor: theme.colors.danger,
    borderRadius: theme.borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.text.white,
    fontWeight: theme.typography.fontWeights.semibold,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: theme.spacing.lg,
    paddingBottom: 80,
    gap: theme.spacing.lg,
  },
  scoreCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.xxl,
    ...theme.shadows.md,
  },
  scoreHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.md,
  },
  scoreTitle: {
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.text.primary,
    maxWidth: '60%',
  },
  progressContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  trendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  trendText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.success,
    fontWeight: theme.typography.fontWeights.medium,
  },
  currentPostureCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    ...theme.shadows.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  currentPostureLabel: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.text.primary,
  },
  currentPostureBadge: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.lg,
  },
  postureIdeal: {
    backgroundColor: '#DCFCE7',
  },
  postureModerate: {
    backgroundColor: '#FEF9C3',
  },
  posturePoor: {
    backgroundColor: '#FEE2E2',
  },
  currentPostureValue: {
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: theme.typography.fontWeights.bold,
  },
  postureTextIdeal: {
    color: '#15803D',
  },
  postureTextModerate: {
    color: '#A16207',
  },
  postureTextPoor: {
    color: '#B91C1C',
  },
  statsRow: {
    flexDirection: 'row',
    gap: theme.spacing.lg,
  },
  statCard: {
    flex: 1,
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    ...theme.shadows.sm,
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
  },
  statLabel: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.secondary,
  },
  statValue: {
    fontSize: theme.typography.fontSizes.xl,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.text.primary,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.primary,
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    ...theme.shadows.md,
  },
  actionButtonText: {
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.text.white,
  },
  menuContainer: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.sm,
    ...theme.shadows.sm,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.divider,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  menuItemText: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.text.primary,
    fontWeight: theme.typography.fontWeights.medium,
  },
  alertBox: {
    backgroundColor: theme.colors.warningLight,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.warning,
  },
  alertContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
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
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.warningDark,
    marginBottom: 2,
  },
  alertLink: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.warningDark,
    textDecorationLine: 'underline',
  },
});
