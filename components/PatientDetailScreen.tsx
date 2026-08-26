import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView, Platform, StatusBar, ActivityIndicator, Linking } from 'react-native';
import { ChevronLeft, TrendingUp, Calendar, AlertCircle, Activity, Clock, Heart, Moon, Target, FileText } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../theme';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../config/api';

interface PatientDetailScreenProps {
  onBack?: () => void;
  patientId?: string;
  navigation: any;
  route?: any;
}

// Mock patient data for stats fallback
const defaultStats = {
    currentScore: 72,
    grade: 'C+',
    trend: -5,
    weeklyData: [82, 78, 75, 72, 70, 68, 72],
    alertLevel: 'critical',
    alertMessage: 'Poor posture detected for 3+ hours today',
    lastSession: 'Today, 2:30 PM',
    sessionDuration: '3.2 hours',
    avgMonitoring: '6.2 hours/day',
    alertsThisWeek: 12,
    alertsLastWeek: 8,
    condition: 'Lower back pain, Forward head posture',
    sessions: 8,
    nextAppointment: 'Tomorrow, 10:00 AM'
};

export default function PatientDetailScreen({ onBack, patientId, navigation, route }: PatientDetailScreenProps) {
  const effectivePatientId = patientId || route?.params?.patientId;
  const handleBack = onBack || (() => navigation.goBack());

  const [loading, setLoading] = useState(true);
  const [patient, setPatient] = useState<any>(null);
  const [sharedData, setSharedData] = useState<any>(null);

  useEffect(() => {
    fetchPatientDetails();
  }, [effectivePatientId]);

  const fetchPatientDetails = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('authToken');
      // Handle mock/demo IDs that aren't real Mongo IDs
      if (effectivePatientId === 'sarah-wilson' || effectivePatientId === 'default' || ['1', '2', '3', '4', '5', '6'].includes(effectivePatientId)) {
          setPatient({
              name: effectivePatientId === 'sarah-wilson' ? 'Sarah Wilson' : 
                    effectivePatientId === '1' ? 'John Doe' :
                    effectivePatientId === '2' ? 'Emily Smith' :
                    effectivePatientId === '3' ? 'Michael Brown' :
                    effectivePatientId === '4' ? 'Sarah Wilson' :
                    effectivePatientId === '5' ? 'David Chen' :
                    effectivePatientId === '6' ? 'Lisa Anderson' : 'Mock Patient',
              email: 'demo@example.com',
              age: 30,
              createdAt: new Date().toISOString(),
              ...defaultStats
          });
          setLoading(false);
          return;
      }

      if (!token) {
          setLoading(false);
          return;
      }

      const response = await fetch(`${API_URL}/physio/patients/${effectivePatientId}`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const json = await response.json();
        // Merge API user data with default stats for demo purposes
        setPatient({
            ...defaultStats,
            ...json.patient,
            initials: json.patient.name ? json.patient.name.split(' ').map((n:string) => n[0]).join('').substring(0,2).toUpperCase() : '??',
            joinDate: new Date(json.patient.createdAt).toLocaleDateString(),
            phone: json.patient.phone || 'N/A'
        });
        setSharedData(json.sharedData);
      } else {
         console.log('Failed to fetch patient details, using mock');
         // Fallback
         setPatient({
             name: 'Patient Error',
             email: 'error@example.com',
             ...defaultStats
         });
      }
    } catch (error) {
        console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
      return (
          <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
              <ActivityIndicator size="large" color={theme.colors.primary} />
          </View>
      );
  }

  if (!patient) return null;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <ChevronLeft size={24} color="#2563EB" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>Patient Details</Text>
            <Text style={styles.headerSubtitle}>{patient.name}</Text>
          </View>
        </View>

        <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
          {/* Patient Info Card */}
          <View style={styles.card}>
            <View style={styles.profileHeader}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{patient.initials}</Text>
              </View>
              <View style={styles.profileInfo}>
                <Text style={styles.patientName}>{patient.name}</Text>
                <Text style={styles.patientMeta}>{patient.age || 'N/A'} years old</Text>
                <Text style={styles.patientMetaSmall}>Patient since {patient.joinDate}</Text>
              </View>
            </View>
            <View style={styles.infoGrid}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Email</Text>
                <Text style={styles.infoValue}>{patient.email}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Phone</Text>
                <Text style={styles.infoValue}>{patient.phone}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Condition</Text>
                <Text style={[styles.infoValue, styles.textRight]}>{patient.condition}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Total Sessions</Text>
                <Text style={styles.infoValue}>{patient.sessions}</Text>
              </View>
            </View>
          </View>

          {/* Shared Medical Data */}
          {sharedData && (Object.keys(sharedData.fields).length > 0 || sharedData.attachments.length > 0) && (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Shared Medical Data</Text>
              
              {/* Shared Fields */}
              <View style={styles.infoGrid}>
                {Object.entries(sharedData.fields).map(([key, value]) => (
                  <View key={key} style={styles.infoRow}>
                    <Text style={styles.infoLabel}>{key.charAt(0).toUpperCase() + key.slice(1)}</Text>
                    <Text style={styles.infoValue}>{value as string}</Text>
                  </View>
                ))}
              </View>

              {/* Attachments */}
              {sharedData.attachments.length > 0 && (
                <View style={styles.attachmentsContainer}>
                  <Text style={[styles.infoLabel, { marginTop: 12, marginBottom: 8 }]}>Attachments</Text>
                  {sharedData.attachments.map((file: any, index: number) => (
                    <TouchableOpacity 
                        key={index} 
                        style={styles.attachmentItem}
                        onPress={() => Linking.openURL(`${API_URL.replace('/api', '')}${file.url}`)}
                    >
                      <FileText size={20} color={'#2563EB'} />
                      <Text style={styles.attachmentName}>{file.name}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          )}

          {/* Alert Status */}
          {patient.alertLevel === 'critical' && (
            <View style={styles.alertCard}>
              <View style={styles.alertHeader}>
                <AlertCircle size={20} color="#DC2626" />
                <View style={styles.alertContent}>
                  <Text style={styles.alertTitle}>Critical Alert</Text>
                  <Text style={styles.alertMessage}>{patient.alertMessage}</Text>
                </View>
              </View>
            </View>
          )}

          {/* Posture Score Card */}
          <LinearGradient
            colors={['#2563EB', '#1d4ed8']}
            style={styles.scoreCard}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.scoreHeader}>
              <View>
                <Text style={styles.scoreLabel}>Current Posture Score</Text>
                <Text style={styles.scoreValue}>{patient.currentScore}%</Text>
              </View>
              <View style={styles.gradeCircle}>
                <Text style={styles.gradeText}>{patient.grade}</Text>
              </View>
            </View>
            <View style={styles.trendContainer}>
              <TrendingUp size={16} color="white" style={patient.trend < 0 ? styles.rotate180 : undefined} />
              <Text style={styles.trendText}>
                {patient.trend > 0 ? '+' : ''}{patient.trend}% {patient.trend > 0 ? 'improvement' : 'decline'} this week
              </Text>
            </View>
          </LinearGradient>

          {/* Posture Trend */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Posture Trend (7 Days)</Text>
            <View style={styles.chartContainer}>
              {patient.weeklyData.map((value: number, index: number) => (
                <View key={index} style={styles.chartBarContainer}>
                  <View style={[styles.chartBar, { height: `${value}%` }]} />
                  <Text style={styles.chartLabel}>
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][index]}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Stats Grid */}
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <View style={styles.statHeader}>
                <Clock size={16} color="#2563EB" />
                <Text style={styles.statLabel}>Avg. Daily</Text>
              </View>
              <Text style={styles.statValue}>{patient.avgMonitoring}</Text>
              <Text style={styles.statSubtext}>Monitoring time</Text>
            </View>

            <View style={styles.statCard}>
              <View style={styles.statHeader}>
                <Target size={16} color="#16A34A" />
                <Text style={styles.statLabel}>Compliance</Text>
              </View>
              <Text style={styles.statValue}>87%</Text>
              <Text style={styles.statSubtext}>Exercise completion</Text>
            </View>

            <View style={styles.statCard}>
              <View style={styles.statHeader}>
                <Heart size={16} color="#EF4444" />
                <Text style={styles.statLabel}>Health Score</Text>
              </View>
              <Text style={styles.statValue}>Good</Text>
              <Text style={styles.statSubtext}>Overall status</Text>
            </View>

            <View style={styles.statCard}>
              <View style={styles.statHeader}>
                <Moon size={16} color="#9333EA" />
                <Text style={styles.statLabel}>Sleep Quality</Text>
              </View>
              <Text style={styles.statValue}>7.2h</Text>
              <Text style={styles.statSubtext}>Average per night</Text>
            </View>
          </View>

          {/* Recent Activity */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Recent Activity</Text>
            <View style={styles.activityList}>
              <View style={styles.activityItem}>
                <Calendar size={16} color="#64748B" />
                <View style={styles.activityContent}>
                  <Text style={styles.activityTitle}>Last session: {patient.lastSession}</Text>
                  <Text style={styles.activitySubtitle}>Duration: {patient.sessionDuration}</Text>
                </View>
              </View>
              <View style={styles.activityItem}>
                <Activity size={16} color="#64748B" />
                <View style={styles.activityContent}>
                  <Text style={styles.activityTitle}>Active monitoring: {patient.avgMonitoring}</Text>
                  <Text style={styles.activitySubtitle}>Average this week</Text>
                </View>
              </View>
              <View style={styles.activityItem}>
                <AlertCircle size={16} color={patient.alertLevel === 'critical' ? '#DC2626' : '#16A34A'} />
                <View style={styles.activityContent}>
                  <Text style={styles.activityTitle}>Alerts triggered: {patient.alertsThisWeek} this week</Text>
                  <Text style={styles.activitySubtitle}>
                    {patient.alertsThisWeek < patient.alertsLastWeek ? 'Down from' : 'Up from'} {patient.alertsLastWeek} last week
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* Next Appointment */}
          <LinearGradient
            colors={['#F0FDF4', '#ECFDF5']}
            style={styles.appointmentCard}
          >
            <View style={styles.appointmentIcon}>
              <Calendar size={20} color="#16A34A" />
            </View>
            <View>
              <Text style={styles.appointmentTitle}>Next Appointment</Text>
              <Text style={styles.appointmentTime}>{patient.nextAppointment}</Text>
            </View>
          </LinearGradient>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity 
            style={styles.primaryButton}
            onPress={() => navigation.navigate('ChatScreen')}
          >
            <Text style={styles.primaryButtonText}>Send Message</Text>
          </TouchableOpacity>
            <TouchableOpacity 
              style={styles.secondaryButton}
              onPress={() => navigation.navigate('PostureHistory')}
            >
              <Text style={styles.secondaryButtonText}>View History</Text>
            </TouchableOpacity>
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
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    gap: 12,
  },
  backButton: {
    padding: 4,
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
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    gap: 16,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 16,
  },
  avatar: {
    width: 64,
    height: 64,
    backgroundColor: '#EFF6FF',
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1D4ED8',
  },
  profileInfo: {
    flex: 1,
  },
  patientName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
  },
  patientMeta: {
    fontSize: 13,
    color: '#64748B',
  },
  patientMetaSmall: {
    fontSize: 12,
    color: '#64748B',
  },
  infoGrid: {
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 12,
    gap: 8,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 13,
    color: '#64748B',
  },
  infoValue: {
    fontSize: 13,
    color: '#0F172A',
  },
  textRight: {
    textAlign: 'right',
    maxWidth: 200,
  },
  alertCard: {
    backgroundColor: '#FEF2F2',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  alertContent: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#0F172A',
    marginBottom: 4,
  },
  alertMessage: {
    fontSize: 13,
    color: '#64748B',
  },
  scoreCard: {
    borderRadius: 16,
    padding: 24,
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
    color: '#FFFFFF',
    marginTop: 4,
  },
  gradeCircle: {
    width: 64,
    height: 64,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gradeText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  trendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  trendText: {
    fontSize: 13,
    color: '#FFFFFF',
  },
  rotate180: {
    transform: [{ rotate: '180deg' }],
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 12,
  },
  chartContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 128,
    gap: 8,
  },
  chartBarContainer: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
    height: '100%',
    justifyContent: 'flex-end',
  },
  chartBar: {
    width: '100%',
    backgroundColor: '#2563EB',
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
  },
  chartLabel: {
    fontSize: 11,
    color: '#64748B',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    width: '48%', // Approx half
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#64748B',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  statSubtext: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 4,
  },
  activityList: {
    gap: 12,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 14,
    color: '#0F172A',
  },
  activitySubtitle: {
    fontSize: 12,
    color: '#64748B',
  },
  appointmentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#BBF7D0', // green-200
    gap: 12,
  },
  appointmentIcon: {
    width: 48,
    height: 48,
    backgroundColor: '#DCFCE7', // green-100
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appointmentTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#0F172A',
  },
  appointmentTime: {
    fontSize: 13,
    color: '#64748B',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  primaryButton: {
    flex: 1,
    backgroundColor: '#2563EB',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  secondaryButtonText: {
    color: '#0F172A',
    fontSize: 14,
    fontWeight: '500',
  },
  attachmentsContainer: {
    marginTop: 16,
    gap: 8,
  },
  attachmentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 12,
  },
  attachmentName: {
    fontSize: 14,
    color: '#334155',
    flex: 1,
  },
});
