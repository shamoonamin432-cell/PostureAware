import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  TextInput, 
  ScrollView, 
  SafeAreaView, 
  Platform, 
  StatusBar,
  ActivityIndicator,
  Alert
} from 'react-native';
import { 
  ChevronLeft, 
  Search, 
  Users, 
  TrendingUp, 
  TrendingDown, 
  AlertCircle, 
  ChevronRight,
  RefreshCcw
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../theme';
import { apiClient } from '../services/apiClient';

interface PatientListScreenProps {
  onBack: () => void;
  onViewPatient: (patientId: string) => void;
}

interface Patient {
  _id: string;
  id: string;
  name: string;
  initials: string;
  color: string;
  score: number;
  trend: 'up' | 'down';
  status: string;
  lastActive: string | null;
  alerts: number;
  totalAppointments: number;
}

export default function PatientListScreen({ onBack, onViewPatient }: PatientListScreenProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'attention'>('all');
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchPatients = async (isRefreshing = false) => {
    try {
      if (isRefreshing) setRefreshing(true);
      else setLoading(true);

      const data = await apiClient.get('/physio/patients');
      
      // Format data for UI if needed
      const formattedPatients = data.map((p: any) => ({
        ...p,
        id: p._id, // Ensure id is available for keys
        lastActive: p.lastActive ? new Date(p.lastActive).toLocaleDateString() : 'No activity'
      }));

      setPatients(formattedPatients);
    } catch (error: any) {
      console.error('Error fetching patients:', error);
      Alert.alert('Error', 'Failed to load patients list');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const filteredPatients = patients.filter((patient) => {
    const matchesSearch = patient.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter =
      filterStatus === 'all' ||
      (filterStatus === 'active' && patient.alerts === 0) ||
      (filterStatus === 'attention' && patient.alerts > 0);
    return matchesSearch && matchesFilter;
  });

  const stats = {
    total: patients.length,
    healthy: patients.filter(p => p.status === 'Excellent' || p.status === 'Good').length,
    critical: patients.filter(p => p.alerts > 0).length
  };

  const getColorStyles = (color: string) => {
    const colors: Record<string, { bg: string, text: string }> = {
      blue: { bg: theme.colors.primaryLight, text: theme.colors.primary },
      purple: { bg: theme.colors.purpleLight, text: theme.colors.purple },
      green: { bg: theme.colors.successLight, text: theme.colors.successDark },
      red: { bg: theme.colors.dangerLight, text: theme.colors.dangerDark },
      orange: { bg: theme.colors.warningLight, text: theme.colors.warningDark },
      pink: { bg: '#FCE7F3', text: '#BE185D' }, // Keep as is if no theme equivalent, or map to closest
    };
    return colors[color] || colors.blue;
  };

  const getStatusStyles = (status: string) => {
    if (status === 'Excellent' || status === 'Good') return { text: theme.colors.success, bg: theme.colors.successLight };
    if (status === 'Fair') return { text: theme.colors.warningDark, bg: theme.colors.warningLight };
    return { text: theme.colors.dangerDark, bg: theme.colors.dangerLight };
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <TouchableOpacity onPress={onBack} style={styles.backButton}>
              <ChevronLeft size={24} color={theme.colors.primary} />
            </TouchableOpacity>
            <View style={styles.headerTitleContainer}>
              <Text style={styles.headerTitle}>Patient List</Text>
              <Text style={styles.headerSubtitle}>{filteredPatients.length} patients</Text>
            </View>
          </View>

          {/* Search Bar */}
          <View style={styles.searchContainer}>
            <Search size={18} color={theme.colors.text.secondary} style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search patients..."
              placeholderTextColor={theme.colors.text.tertiary}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        {/* Filter Tabs */}
        <View style={styles.filterTabs}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterTabsContent}>
            {['all', 'active', 'attention'].map((status) => (
              <TouchableOpacity
                key={status}
                onPress={() => setFilterStatus(status as any)}
                style={[
                  styles.filterTab,
                  filterStatus === status ? styles.activeFilterTab : styles.inactiveFilterTab
                ]}
              >
                <Text style={[
                  styles.filterTabText,
                  filterStatus === status ? styles.activeFilterTabText : styles.inactiveFilterTabText
                ]}>
                  {status === 'all' ? 'All Patients' : status.charAt(0).toUpperCase() + status.slice(1)}
                  {status === 'attention' && ' (Needs Attention)'}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

          {/* Stats Summary */}
        <LinearGradient
          colors={[theme.colors.primaryLight, theme.colors.purpleLight]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.statsSummary}
        >
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.total}</Text>
              <Text style={styles.statLabel}>Total</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: theme.colors.success }]} >{stats.healthy}</Text>
              <Text style={styles.statLabel}>Healthy</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: theme.colors.dangerDark }]} >{stats.critical}</Text>
              <Text style={styles.statLabel}>Critical</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Patient List */}
        {loading && !refreshing ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={styles.loadingText}>Loading patients...</Text>
          </View>
        ) : (
          <ScrollView 
            style={styles.content} 
            contentContainerStyle={styles.contentContainer}
            showsVerticalScrollIndicator={false}
          >
            <TouchableOpacity 
              onPress={() => fetchPatients(true)} 
              style={styles.refreshButton}
              disabled={refreshing}
            >
              <RefreshCcw size={16} color={theme.colors.primary} style={refreshing ? styles.rotating : {}} />
              <Text style={styles.refreshText}>{refreshing ? 'Refreshing...' : 'Refresh List'}</Text>
            </TouchableOpacity>

            {filteredPatients.map((patient) => {
            const colorStyles = getColorStyles(patient.color);
            const statusStyles = getStatusStyles(patient.status);
            
            return (
              <TouchableOpacity
                key={patient.id}
                onPress={() => onViewPatient(patient.id)}
                style={styles.patientCard}
              >
                <View style={styles.patientCardInner}>
                  <View style={[styles.avatar, { backgroundColor: colorStyles.bg }]}>
                    <Text style={[styles.avatarText, { color: colorStyles.text }]}>{patient.initials}</Text>
                  </View>

                  <View style={styles.patientInfo}>
                    <View style={styles.patientHeader}>
                      <Text style={styles.patientName}>{patient.name}</Text>
                      {patient.alerts > 0 && (
                        <View style={styles.alertBadge}>
                          <AlertCircle size={12} color={theme.colors.dangerDark} />
                          <Text style={styles.alertText}>{patient.alerts}</Text>
                        </View>
                      )}
                    </View>

                    <View style={styles.patientMeta}>
                      <View style={[styles.statusBadge, { backgroundColor: statusStyles.bg }]}>
                        <Text style={[styles.statusText, { color: statusStyles.text }]}>{patient.status}</Text>
                      </View>
                      <Text style={styles.dotSeparator}>•</Text>
                      <Text style={styles.lastActive}>{patient.lastActive}</Text>
                    </View>

                    <View style={styles.scoreRow}>
                      <View style={styles.scoreContainer}>
                        <Text style={styles.scoreLabel}>Posture Score:</Text>
                        <Text style={styles.scoreValue}>{patient.score}%</Text>
                        {patient.trend === 'up' ? (
                          <TrendingUp size={14} color={theme.colors.success} />
                        ) : (
                          <TrendingDown size={14} color={theme.colors.dangerDark} />
                        )}
                      </View>
                      <ChevronRight size={18} color={theme.colors.text.tertiary} />
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}

          {filteredPatients.length === 0 && (
            <View style={styles.emptyState}>
              <Users size={48} color={theme.colors.text.tertiary} style={styles.emptyIcon} />
              <Text style={styles.emptyText}>No patients found</Text>
            </View>
          )}
        </ScrollView>
        )}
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
    padding: theme.spacing.md,
    backgroundColor: theme.colors.card,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.divider,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  backButton: {
    marginRight: theme.spacing.sm,
  },
  headerTitleContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  headerSubtitle: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.secondary,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: theme.spacing.sm,
    height: 40,
  },
  searchIcon: {
    marginRight: theme.spacing.xs,
  },
  searchInput: {
    flex: 1,
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.text.primary,
    height: '100%',
  },
  filterTabs: {
    backgroundColor: theme.colors.card,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.divider,
    paddingVertical: theme.spacing.sm,
  },
  filterTabsContent: {
    paddingHorizontal: theme.spacing.md,
    gap: theme.spacing.xs,
  },
  filterTab: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.md,
  },
  activeFilterTab: {
    backgroundColor: theme.colors.primary,
  },
  inactiveFilterTab: {
    backgroundColor: theme.colors.background,
  },
  filterTabText: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: '500',
  },
  activeFilterTabText: {
    color: theme.colors.text.white,
  },
  inactiveFilterTabText: {
    color: theme.colors.text.secondary,
  },
  statsSummary: {
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.divider,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  statLabel: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.text.secondary,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: theme.spacing.md,
    paddingBottom: 40,
    gap: theme.spacing.xs,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.text.secondary,
  },
  refreshButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    gap: 6,
    marginBottom: 8,
  },
  refreshText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.primary,
    fontWeight: '500',
  },
  rotating: {
    // Note: Animation would need a proper Animated implementation,
    // this is just a placeholder for the logic
  },
  patientCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.divider,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  patientCardInner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.sm,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: '600',
  },
  patientInfo: {
    flex: 1,
  },
  patientHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  patientName: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: '500',
    color: theme.colors.text.primary,
  },
  alertBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.dangerLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 12,
    gap: 4,
  },
  alertText: {
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: '500',
    color: theme.colors.dangerDark,
  },
  patientMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
    gap: theme.spacing.xs,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  statusText: {
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: '500',
  },
  dotSeparator: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.text.secondary,
  },
  lastActive: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.text.secondary,
  },
  scoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  scoreLabel: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.secondary,
  },
  scoreValue: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
  },
  emptyIcon: {
    marginBottom: theme.spacing.sm,
  },
  emptyText: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.text.secondary,
  },
});
