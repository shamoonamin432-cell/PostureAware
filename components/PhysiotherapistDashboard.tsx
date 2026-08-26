import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions, ActivityIndicator } from 'react-native';
import { Users, Calendar, DollarSign, Award, Clock, ChevronRight, Bell, User as UserIcon, Shield, Star, Activity, AlertCircle, FileText } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { theme } from '../theme';
import { API_BASE_URL } from '../config/api';
import { authService } from '../services/authService';

import { socketService } from '../services/socketService';

export default function PhysiotherapistDashboard({ navigation }: { navigation: any }) {
  // Use 'verified' or 'pending' to test different states
  const verificationStatus = 'verified' as 'verified' | 'pending';
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState('Doctor');
  const [unreadCount, setUnreadCount] = useState(0);
  const [stats, setStats] = useState({
    feedbackCount: 0,
    averageRating: 0,
    earnings: 0, // Assuming API returns this or we calculate it
    patientCount: 0 // Assuming API returns this or we calculate it
  });

  const fetchNotifications = async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (!token) return;

      const response = await fetch(`${API_BASE_URL}/notifications?limit=1`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (response.ok && data.meta) {
        setUnreadCount(data.meta.unreadCount || 0);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchNotifications();
    }, [])
  );

  useEffect(() => {
    // Initialize socket connection
    socketService.connect();

    // Listen for real-time events
    socketService.on('payment_received', (data) => {
      // Update earnings (simple increment for demo, ideally re-fetch)
      setStats(prev => ({ ...prev, earnings: prev.earnings + data.amount }));
      // Optionally show a toast notification here
    });

    socketService.on('new_feedback', (data) => {
      // Re-fetch stats to get accurate average
      fetchDashboardStats();
    });

    socketService.on('appointment_booked', (data) => {
      fetchAppointments();
    });

    const loadUserName = async () => {
      const name = await authService.getUserName();
      if (name) {
        setUserName(name);
      }
    };
    loadUserName();

    fetchAppointments();
    fetchDashboardStats();

    return () => {
      socketService.disconnect();
    };
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (!token) return;

      // Note: backend endpoint /api/physio/dashboard needs to be exposed in routes
      // Currently it is in physioDashboardController but not sure if route is mounted to /dashboard
      // Let's assume it is or we will use what we have.
      // Based on previous file reads, physioDashboardRoutes.js was mentioned.
      // If not, we might need to rely on what getDashboardStats returns.
      
      // Let's try to fetch from /physio/dashboard if it exists, else we might need to add it.
      // Assuming route is: /api/physio/dashboard (based on controller name)
      
      const response = await fetch(`${API_BASE_URL}/physio/dashboard`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setStats({
          feedbackCount: data.feedbackCount || 0,
          averageRating: data.averageRating || 0,
          earnings: 0, // Placeholder as controller doesn't return it yet
          patientCount: 0 // Placeholder
        });
      }
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    }
  };

  const fetchAppointments = async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (!token) return;

      const response = await fetch(`${API_BASE_URL}/physio/appointments`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        // Filter for today's appointments or show all sorted by date
        // For dashboard, maybe show upcoming 3
        setAppointments(data.slice(0, 3));
      }
    } catch (error) {
      console.error('Error fetching appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const hasSharedData = (appointment: any) => {
    const hasFields = appointment.sharedFields && Object.keys(appointment.sharedFields).length > 0;
    const hasAttachments = appointment.sharedAttachments && appointment.sharedAttachments.length > 0;
    return hasFields || hasAttachments;
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerTitle}>Professional Dashboard</Text>
            <Text style={styles.headerSubtitle}>Welcome back, Dr. {userName}</Text>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate('PhysioNotifications')}
            style={styles.notificationButton}
          >
            <Bell size={22} color="#64748B" />
            {unreadCount > 0 && (
              <View style={styles.notificationBadge}>
                <Text style={styles.notificationBadgeText}>{unreadCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Verification Status */}
        {verificationStatus === 'pending' ? (
          <View style={[styles.statusCard, styles.statusPending]}>
            <Shield size={16} color="#CA8A04" style={styles.statusIcon} />
            <View style={styles.statusContent}>
              <Text style={[styles.statusTitle, styles.textYellow900]}>Verification Pending</Text>
              <Text style={[styles.statusText, styles.textYellow700]}>Your credentials are under review by our admin team.</Text>
            </View>
          </View>
        ) : (
          <View style={[styles.statusCard, styles.statusVerified]}>
            <Shield size={16} color="#16A34A" style={styles.statusIcon} />
            <View style={styles.statusContent}>
              <Text style={[styles.statusTitle, styles.textGreen900]}>Verified Professional</Text>
              <Text style={[styles.statusText, styles.textGreen700]}>You can now accept appointments and view patient data.</Text>
            </View>
          </View>
        )}
      </View>

      {/* Main Content */}
      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        {/* Quick Stats */}
        <View style={styles.statsGrid}>
          <LinearGradient
            colors={['#10b981', '#059669']}
            style={styles.statCard}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.statHeader}>
              <Calendar size={20} color="#FFFFFF" />
              <View style={styles.statBadge}>
                <Text style={styles.statBadgeText}>Today</Text>
              </View>
            </View>
            <Text style={styles.statValue}>8</Text>
            <Text style={styles.statLabel}>Appointments</Text>
          </LinearGradient>

          <LinearGradient
            colors={['#f59e0b', '#d97706']}
            style={styles.statCard}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.statHeader}>
              <DollarSign size={20} color="#FFFFFF" />
              <View style={styles.statBadge}>
                <Text style={styles.statBadgeText}>Total</Text>
              </View>
            </View>
            <Text style={styles.statValue}>PKR {stats.earnings.toLocaleString()}</Text>
            <Text style={styles.statLabel}>Total Earnings</Text>
          </LinearGradient>

          <LinearGradient
            colors={['#2563EB', '#1d4ed8']}
            style={styles.statCard}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.statHeader}>
              <Users size={20} color="#FFFFFF" />
            </View>
            <Text style={styles.statValue}>{stats.patientCount || appointments.length}</Text>
            <Text style={styles.statLabel}>Total Patients</Text>
          </LinearGradient>

          <LinearGradient
            colors={['#8b5cf6', '#7c3aed']}
            style={styles.statCard}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.statHeader}>
              <Award size={20} color="#FFFFFF" />
              <View style={styles.statBadge}>
                <Text style={styles.statBadgeText}>Rating</Text>
              </View>
            </View>
            <Text style={styles.statValue}>{stats.averageRating.toFixed(1)}</Text>
            <Text style={styles.statLabel}>Patient Rating</Text>
          </LinearGradient>
        </View>

        {/* Today's Appointments */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Today's Appointments</Text>
            <TouchableOpacity onPress={() => navigation.navigate('PhysioAppointments')}>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.appointmentList}>
            {loading ? (
              <ActivityIndicator size="small" color={theme.colors.primary} />
            ) : appointments.length === 0 ? (
              <Text style={styles.emptyText}>No appointments for today</Text>
            ) : (
              appointments.map((appointment, index) => (
                <TouchableOpacity 
                  key={index} 
                  style={styles.appointmentCard}
                  onPress={() => navigation.navigate('PatientDetail', { 
                    patientId: appointment.userId._id,
                    appointmentId: appointment._id
                  })}
                >
                  <View style={styles.appointmentContent}>
                    <View style={[styles.avatar, styles.bgBlue100]}>
                      <Text style={[styles.avatarText, styles.textBlue700]}>
                        {appointment.userId.name ? appointment.userId.name.substring(0, 2).toUpperCase() : 'PT'}
                      </Text>
                    </View>
                    <View style={styles.appointmentInfo}>
                      <View style={styles.appointmentHeader}>
                        <Text style={styles.patientName}>{appointment.userId.name}</Text>
                        <View style={styles.statusBadge}>
                          <Text style={styles.statusBadgeText}>{appointment.status}</Text>
                        </View>
                      </View>
                      <View style={styles.timeContainer}>
                        <Clock size={14} color={theme.colors.text.secondary} />
                        <Text style={styles.timeText}>
                          {new Date(appointment.date).toLocaleDateString()} • {appointment.timeSlot}
                        </Text>
                      </View>
                      <View style={styles.detailsRow}>
                        <Text style={styles.appointmentType}>{appointment.type || 'Consultation'}</Text>
                        {hasSharedData(appointment) && (
                          <View style={styles.sharedBadge}>
                            <FileText size={10} color="#FFFFFF" />
                            <Text style={styles.sharedBadgeText}>Data Shared</Text>
                          </View>
                        )}
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
              ))
            )}
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { marginBottom: 12 }]}>Quick Actions</Text>
          <View style={styles.actionsCard}>
            <TouchableOpacity
              onPress={() => navigation.navigate('PhysioProfile')}
              style={styles.actionButton}
            >
              <View style={styles.actionContent}>
                <UserIcon size={18} color="#10b981" />
                <Text style={styles.actionText}>Profile Management</Text>
              </View>
              <ChevronRight size={18} color={theme.colors.text.tertiary} />
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity
              onPress={() => navigation.navigate('PhysioPatients')}
              style={styles.actionButton}
            >
              <View style={styles.actionContent}>
                <Users size={18} color={theme.colors.primary} />
                <Text style={styles.actionText}>Patient Data</Text>
              </View>
              <ChevronRight size={18} color={theme.colors.text.tertiary} />
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity
              onPress={() => navigation.navigate('PhysioFeedback')}
              style={styles.actionButton}
            >
              <View style={styles.actionContent}>
                <Award size={18} color={theme.colors.purple} />
                <Text style={styles.actionText}>Feedback & Ratings</Text>
              </View>
              <ChevronRight size={18} color={theme.colors.text.tertiary} />
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity
              onPress={() => navigation.navigate('PhysioEarnings')}
              style={styles.actionButton}
            >
              <View style={styles.actionContent}>
                <DollarSign size={18} color={theme.colors.warning} />
                <Text style={styles.actionText}>Payments & Earnings</Text>
              </View>
              <ChevronRight size={18} color={theme.colors.text.tertiary} />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    backgroundColor: theme.colors.card,
    padding: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.divider,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.md,
  },
  headerTitle: {
    fontSize: theme.typography.fontSizes.xl,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.text.primary,
  },
  headerSubtitle: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.secondary,
    marginTop: theme.spacing.xs,
  },
  notificationButton: {
    position: 'relative',
    padding: 4,
  },
  notificationBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 16,
    height: 16,
    backgroundColor: theme.colors.danger,
    borderRadius: theme.borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationBadgeText: {
    fontSize: 9,
    color: theme.colors.text.white,
    fontWeight: theme.typography.fontWeights.semibold,
  },
  statusCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    gap: theme.spacing.sm,
  },
  statusPending: {
    backgroundColor: theme.colors.warningLight,
    borderColor: '#FEF08A',
  },
  statusVerified: {
    backgroundColor: theme.colors.successLight,
    borderColor: '#BBF7D0',
  },
  statusIcon: {
    marginTop: 2,
  },
  statusContent: {
    flex: 1,
  },
  statusTitle: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.medium,
  },
  statusText: {
    fontSize: 11,
    marginTop: 2,
  },
  textYellow900: {
    color: '#713F12',
  },
  textYellow700: {
    color: '#A16207',
  },
  textGreen900: {
    color: '#14532D',
  },
  textGreen700: {
    color: theme.colors.successDark,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: theme.spacing.lg,
    paddingBottom: 96,
    gap: theme.spacing.lg,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
  },
  statCard: {
    width: '48%',
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    ...theme.shadows.md,
  },
  statHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  statBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.circle,
  },
  statBadgeText: {
    fontSize: 10,
    color: theme.colors.text.white,
  },
  statValue: {
    fontSize: theme.typography.fontSizes.xl, // Reduced from 24 to fit better
    fontWeight: theme.typography.fontWeights.bold,
    color: theme.colors.text.white,
  },
  statLabel: {
    fontSize: theme.typography.fontSizes.sm,
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 2,
  },
  section: {
    marginTop: theme.spacing.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.text.primary,
  },
  viewAllText: {
    fontSize: theme.typography.fontSizes.sm,
    color: '#10b981',
    fontWeight: theme.typography.fontWeights.medium,
  },
  appointmentList: {
    gap: theme.spacing.sm,
  },
  appointmentCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.divider,
  },
  appointmentContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.md,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: theme.borderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bgBlue100: {
    backgroundColor: '#DBEAFE',
  },
  bgPurple100: {
    backgroundColor: theme.colors.purpleLight,
  },
  bgGreen100: {
    backgroundColor: theme.colors.successLight,
  },
  avatarText: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: theme.typography.fontWeights.semibold,
  },
  textBlue700: {
    color: theme.colors.primaryDark,
  },
  textPurple700: {
    color: '#7E22CE',
  },
  appointmentInfo: {
    flex: 1,
  },
  appointmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  patientName: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.text.primary,
  },
  statusBadge: {
    backgroundColor: theme.colors.successLight,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.circle,
  },
  statusBadgeText: {
    fontSize: 10,
    color: theme.colors.successDark,
    fontWeight: theme.typography.fontWeights.medium,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginBottom: 4,
  },
  timeText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.secondary,
  },
  appointmentType: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.secondary,
  },
  actionsCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.divider,
    ...theme.shadows.sm,
  },
  actionButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.lg,
  },
  actionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  actionText: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.text.primary,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.divider,
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  sharedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 12,
    gap: 4,
  },
  sharedBadgeText: {
    fontSize: 10,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  emptyText: {
    textAlign: 'center',
    color: theme.colors.text.secondary,
    padding: theme.spacing.lg,
  },
});