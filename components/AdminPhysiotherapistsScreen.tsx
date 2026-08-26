import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet, Modal, Alert, Platform, StatusBar, ActivityIndicator, RefreshControl, Linking } from 'react-native';
import { ArrowLeft, Search, Shield, CheckCircle, XCircle, Clock, Eye, FileText, Award, ChevronDown, ChevronUp, ExternalLink, Trash2, Copy } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Clipboard from 'expo-clipboard';
import { theme } from '../theme';
import { API_URL } from '../config/api';
import { authService } from '../services/authService';

interface AdminPhysiotherapistsScreenProps {
  onBack: () => void;
}

interface Physiotherapist {
  _id: string; // Changed from id: number
  id: string; // For compatibility
  name: string;
  email: string;
  phone: string;
  address: string;
  specialization: string;
  experience: string;
  qualification: string;
  registrationNumber: string;
  cnic: string;
  degreeCertificate: string;
  licenseCertificate: string;
  verificationStatus: 'pending' | 'verified' | 'rejected'; // Maps to backend 'status'
  status?: string; // Backend field
  patients: number;
  rating: number;
  joinDate: string;
  createdAt?: string;
}

export default function AdminPhysiotherapistsScreen({ onBack }: AdminPhysiotherapistsScreenProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedPhysio, setExpandedPhysio] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'verified' | 'rejected'>('all');
  const [physios, setPhysios] = useState<Physiotherapist[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal state for rejection
  const [isRejectModalVisible, setIsRejectModalVisible] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [selectedPhysioId, setSelectedPhysioId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchPhysios();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchPhysios().finally(() => setRefreshing(false));
  }, []);

  const fetchPhysios = async () => {
    try {
      setLoading(true);
      const token = await authService.getToken();
      const response = await fetch(`${API_URL}/admin/physios`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Failed to fetch physiotherapists');
      const data = await response.json();
      
      // Map backend data to frontend interface
      const mappedData = data.map((user: any) => ({
        _id: user._id,
        id: user._id,
        name: user.name || 'Unknown',
        email: user.email || '',
        phone: user.phone || 'N/A',
        address: user.address || 'N/A',
        specialization: user.specialization || 'General',
        experience: user.experience || 'N/A',
        qualification: user.qualification || 'N/A',
        registrationNumber: user.registrationNumber || 'N/A',
        cnic: user.cnic || 'N/A',
        degreeCertificate: user.degreeCertificate || 'N/A',
        licenseCertificate: user.licenseCertificate || 'N/A',
        verificationStatus: user.status === 'approved' ? 'verified' : (user.status || 'pending'),
        patients: 0, 
        rating: 0,
        joinDate: user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A',
      }));
      setPhysios(mappedData);
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Could not load physiotherapists');
    } finally {
      setLoading(false);
    }
  };

  const filteredPhysios = physios.filter(physio => {
    const matchesSearch = (physio.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (physio.specialization || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterStatus === 'all' || physio.verificationStatus === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const handleVerify = async (physioId: string) => {
    const physio = physios.find(p => p._id === physioId);
    
    Alert.alert(
      'Verify Physiotherapist?',
      `Name: ${physio?.name || ''}\nEmail: ${physio?.email || ''}\nSpecialization: ${physio?.specialization || ''}\n\nBy confirming, you certify that credentials are valid.`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Verify',
          onPress: async () => {
            try {
              const token = await authService.getToken();
              const response = await fetch(`${API_URL}/admin/physio/${physioId}/approve`, {
                method: 'PATCH',
                headers: { Authorization: `Bearer ${token}` }
              });
              
              if (!response.ok) throw new Error('Failed to approve');
              
              setPhysios(physios.map(p => 
                p._id === physioId ? { ...p, verificationStatus: 'verified' as const } : p
              ));
              Alert.alert('Success', `Physiotherapist Verified Successfully!\nVerification email sent to: ${physio?.email || ''}`);
            } catch (error) {
              Alert.alert('Error', 'Failed to verify physiotherapist');
            }
          },
        },
      ]
    );
  };

  const handleDelete = async (physioId: string) => {
    const physio = physios.find(p => p._id === physioId);

    Alert.alert(
      'Delete Profile?',
      `Are you sure you want to permanently delete the profile for ${physio?.name}?\n\nThis action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const token = await authService.getToken();
              const response = await fetch(`${API_URL}/admin/users/${physioId}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
              });

              if (!response.ok) throw new Error('Failed to delete');

              setPhysios(physios.filter(p => p._id !== physioId));
              Alert.alert('Success', 'Profile deleted successfully');
            } catch (error) {
              Alert.alert('Error', 'Failed to delete profile');
            }
          }
        }
      ]
    );
  };

  const initiateReject = (physioId: string) => {
    setSelectedPhysioId(physioId);
    setRejectionReason('');
    setIsRejectModalVisible(true);
  };

  const confirmReject = async () => {
    if (!rejectionReason.trim()) {
      Alert.alert('Error', 'A reason is required to reject an application.');
      return;
    }

    if (selectedPhysioId === null) return;

    const physio = physios.find(p => p._id === selectedPhysioId);

    try {
      const token = await authService.getToken();
      const response = await fetch(`${API_URL}/admin/physio/${selectedPhysioId}/reject`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ reason: rejectionReason })
      });
      
      if (!response.ok) throw new Error('Failed to reject');

      setPhysios(physios.map(p => 
        p._id === selectedPhysioId ? { ...p, verificationStatus: 'rejected' as const } : p
      ));
      
      setIsRejectModalVisible(false);
      
      Alert.alert(
        'Application Rejected',
        `Rejection email sent to: ${physio?.email || ''}\nReason: "${rejectionReason}"`
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to reject physiotherapist');
    }
  };

  const handleCopy = async (text: string, label: string) => {
    await Clipboard.setStringAsync(text);
    Alert.alert('Copied', `${label} copied to clipboard`);
  };

  const pendingCount = physios.filter(p => p.verificationStatus === 'pending').length;
  const verifiedCount = physios.filter(p => p.verificationStatus === 'verified').length;
  const rejectedCount = physios.filter(p => p.verificationStatus === 'rejected').length;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'verified':
        return (
          <View style={[styles.badge, styles.badgeVerified]}>
            <CheckCircle size={12} color="#15803D" />
            <Text style={styles.badgeTextVerified}>Verified</Text>
          </View>
        );
      case 'pending':
        return (
          <View style={[styles.badge, styles.badgePending]}>
            <Clock size={12} color="#A16207" />
            <Text style={styles.badgeTextPending}>Pending</Text>
          </View>
        );
      case 'rejected':
        return (
          <View style={[styles.badge, styles.badgeRejected]}>
            <XCircle size={12} color="#B91C1C" />
            <Text style={styles.badgeTextRejected}>Rejected</Text>
          </View>
        );
      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <TouchableOpacity onPress={onBack} style={styles.backButton}>
              <ArrowLeft size={20} color={theme.colors.text.primary} />
            </TouchableOpacity>
            <View>
              <Text style={styles.headerTitle}>Physiotherapist Verification</Text>
              <Text style={styles.headerSubtitle}>{physios.length} total professionals</Text>
            </View>
          </View>

          {/* Search Bar */}
          <View style={styles.searchContainer}>
            <Search size={18} color={theme.colors.text.tertiary} style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by name or specialization..."
              placeholderTextColor={theme.colors.text.tertiary}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          {/* Filter Buttons */}
          <View style={styles.filterContainer}>
            <TouchableOpacity
              onPress={() => setFilterStatus('all')}
              style={[styles.filterButton, filterStatus === 'all' ? styles.filterButtonActiveAll : styles.filterButtonInactive]}
            >
              <Text style={[styles.filterButtonText, filterStatus === 'all' ? styles.filterButtonTextActive : styles.filterButtonTextInactive]}>
                All ({physios.length})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setFilterStatus('pending')}
              style={[styles.filterButton, filterStatus === 'pending' ? styles.filterButtonActivePending : styles.filterButtonInactive]}
            >
              <Text style={[styles.filterButtonText, filterStatus === 'pending' ? styles.filterButtonTextActive : styles.filterButtonTextInactive]}>
                Pending ({pendingCount})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setFilterStatus('verified')}
              style={[styles.filterButton, filterStatus === 'verified' ? styles.filterButtonActiveVerified : styles.filterButtonInactive]}
            >
              <Text style={[styles.filterButtonText, filterStatus === 'verified' ? styles.filterButtonTextActive : styles.filterButtonTextInactive]}>
                Verified ({verifiedCount})
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Main Content */}
        {loading ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
          </View>
        ) : (
          <ScrollView
            style={styles.content}
            contentContainerStyle={styles.contentContainer}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[theme.colors.primary]} />
            }
          >
          {/* Stats Overview */}
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={[styles.statValue, { color: theme.colors.success }]}>{verifiedCount}</Text>
              <Text style={styles.statLabel}>Verified</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.statValue, { color: theme.colors.warningDark }]}>{pendingCount}</Text>
              <Text style={styles.statLabel}>Pending Review</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.statValue, { color: theme.colors.dangerDark }]}>{rejectedCount}</Text>
              <Text style={styles.statLabel}>Rejected</Text>
            </View>
          </View>

          {/* Physiotherapist List */}
          <View style={styles.listContainer}>
            {filteredPhysios.length === 0 ? (
              <View style={styles.emptyState}>
                <Shield size={48} color={theme.colors.text.tertiary} style={styles.emptyIcon} />
                <Text style={styles.emptyText}>No physiotherapists found</Text>
              </View>
            ) : (
              filteredPhysios.map((physio) => (
                <View key={physio.id} style={styles.card}>
                  <View style={styles.cardHeader}>
                    <View style={styles.cardInfo}>
                      <View style={styles.cardTitleRow}>
                        <Text style={styles.cardTitle}>{physio.name}</Text>
                        {getStatusBadge(physio.verificationStatus)}
                      </View>
                      <Text style={styles.cardSubtitle}>{physio.specialization}</Text>
                      <Text style={styles.cardMeta}>
                        {physio.qualification} • {physio.experience} • Joined {physio.joinDate}
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => setExpandedPhysio(expandedPhysio === physio.id ? null : physio.id)}
                      style={styles.expandButton}
                    >
                      {expandedPhysio === physio.id ? (
                        <ChevronUp size={18} color={theme.colors.text.secondary} />
                      ) : (
                        <ChevronDown size={18} color={theme.colors.text.secondary} />
                      )}
                    </TouchableOpacity>
                  </View>

                  {expandedPhysio === physio.id && (
                    <View style={styles.expandedContent}>
                      {/* Contact Information */}
                      <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Contact Information</Text>
                        <View style={styles.infoRow}>
                          <Text style={styles.infoLabel}>Email:</Text>
                          <Text style={styles.infoValue}>{physio.email}</Text>
                        </View>
                        <View style={styles.infoRow}>
                          <Text style={styles.infoLabel}>Phone:</Text>
                          <Text style={styles.infoValue}>{physio.phone}</Text>
                        </View>
                        <View style={styles.infoRow}>
                          <Text style={styles.infoLabel}>Address:</Text>
                          <Text style={styles.infoValue}>{physio.address}</Text>
                        </View>
                        <View style={styles.infoRow}>
                          <Text style={styles.infoLabel}>Reg No:</Text>
                          <Text style={styles.infoValue}>{physio.registrationNumber}</Text>
                          <TouchableOpacity onPress={() => handleCopy(physio.registrationNumber, 'Registration Number')} style={styles.copyButton}>
                            <Copy size={14} color={theme.colors.primary} />
                          </TouchableOpacity>
                        </View>
                        <View style={styles.infoRow}>
                          <Text style={styles.infoLabel}>CNIC:</Text>
                          <Text style={styles.infoValue}>{physio.cnic}</Text>
                          <TouchableOpacity onPress={() => handleCopy(physio.cnic, 'CNIC')} style={styles.copyButton}>
                            <Copy size={14} color={theme.colors.primary} />
                          </TouchableOpacity>
                        </View>
                      </View>

                      {/* Verification Link */}
                      <TouchableOpacity 
                        style={styles.verificationLinkButton}
                        onPress={() => {
                          const url = `https://accounts.ahpc.org.pk/verification?registrationNumber=${encodeURIComponent(physio.registrationNumber)}`;
                          Linking.openURL(url).catch(err => Alert.alert('Error', 'Could not open link'));
                        }}
                      >
                        <ExternalLink size={16} color={theme.colors.primary} />
                        <Text style={styles.verificationLinkText}>Verify on AHPC Website</Text>
                      </TouchableOpacity>

                      {/* Credentials */}
                      <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Submitted Credentials</Text>
                        <View style={styles.credentialsList}>
                          <TouchableOpacity style={[styles.credentialButton, { backgroundColor: '#EFF6FF' }]}>
                            <View style={styles.credentialInfo}>
                              <FileText size={16} color={theme.colors.info} />
                              <Text style={styles.credentialText}>{physio.degreeCertificate}</Text>
                            </View>
                            <Eye size={16} color={theme.colors.info} />
                          </TouchableOpacity>
                          <TouchableOpacity style={[styles.credentialButton, { backgroundColor: theme.colors.purpleLight }]}>
                            <View style={styles.credentialInfo}>
                              <Award size={16} color={theme.colors.purple} />
                              <Text style={styles.credentialText}>{physio.licenseCertificate}</Text>
                            </View>
                            <Eye size={16} color={theme.colors.purple} />
                          </TouchableOpacity>
                        </View>
                      </View>

                      {/* Action Buttons */}
                      {physio.verificationStatus === 'pending' && (
                        <View style={styles.actionButtons}>
                          <TouchableOpacity
                            onPress={() => handleVerify(physio.id)}
                            style={[styles.actionButton, { backgroundColor: theme.colors.success }]}
                          >
                            <CheckCircle size={16} color={theme.colors.text.white} />
                            <Text style={styles.actionButtonText}>Verify Credentials</Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            onPress={() => initiateReject(physio.id)}
                            style={[styles.actionButton, { backgroundColor: theme.colors.dangerDark }]}
                          >
                            <XCircle size={16} color={theme.colors.text.white} />
                            <Text style={styles.actionButtonText}>Reject</Text>
                          </TouchableOpacity>
                        </View>
                      )}

                      {physio.verificationStatus === 'verified' && (
                        <View>
                          <View style={[styles.statusBox, { backgroundColor: theme.colors.successLight, borderColor: theme.colors.successLight, marginBottom: 12 }]}>
                            <Text style={[styles.statusBoxText, { color: theme.colors.successDark }]}>
                              <Text style={{ fontWeight: '600' }}>Status:</Text> This professional is verified and can accept appointments.
                            </Text>
                          </View>
                          <TouchableOpacity
                            onPress={() => handleDelete(physio.id)}
                            style={[styles.actionButton, { backgroundColor: theme.colors.danger, marginTop: 0 }]}
                          >
                            <Trash2 size={16} color={theme.colors.text.white} />
                            <Text style={styles.actionButtonText}>Delete Profile</Text>
                          </TouchableOpacity>
                        </View>
                      )}

                      {physio.verificationStatus === 'rejected' && (
                        <View>
                          <View style={[styles.statusBox, { backgroundColor: theme.colors.dangerLight, borderColor: theme.colors.dangerLight, marginBottom: 12 }]}>
                            <Text style={[styles.statusBoxText, { color: theme.colors.dangerDark }]}>
                              <Text style={{ fontWeight: '600' }}>Status:</Text> Credentials rejected. Professional has been notified to resubmit.
                            </Text>
                          </View>
                          <TouchableOpacity
                            onPress={() => handleDelete(physio.id)}
                            style={[styles.actionButton, { backgroundColor: theme.colors.danger, marginTop: 0 }]}
                          >
                            <Trash2 size={16} color={theme.colors.text.white} />
                            <Text style={styles.actionButtonText}>Delete Profile</Text>
                          </TouchableOpacity>
                        </View>
                      )}
                    </View>
                  )}
                </View>
              ))
            )}
          </View>

          {/* Info Note */}
          <View style={styles.infoNote}>
            <Text style={styles.infoNoteText}>
              <Text style={{ fontWeight: '600' }}>Important:</Text> Only verified physiotherapists can accept appointments and appear in user listings. Review credentials carefully before verification.
            </Text>
          </View>
        </ScrollView>
        )}

        {/* Rejection Modal */}
        <Modal
          visible={isRejectModalVisible}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setIsRejectModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Reject Application</Text>
              <Text style={styles.modalSubtitle}>
                Please provide a detailed reason for rejection. This will be sent to the applicant via email.
              </Text>
              
              <TextInput
                style={styles.reasonInput}
                multiline
                numberOfLines={4}
                placeholder="Enter rejection reason..."
                placeholderTextColor={theme.colors.text.tertiary}
                value={rejectionReason}
                onChangeText={setRejectionReason}
                textAlignVertical="top"
              />

              <View style={styles.modalActions}>
                <TouchableOpacity
                  onPress={() => setIsRejectModalVisible(false)}
                  style={styles.modalCancelButton}
                >
                  <Text style={styles.modalCancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={confirmReject}
                  style={styles.modalRejectButton}
                >
                  <Text style={styles.modalRejectButtonText}>Confirm Rejection</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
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
    padding: 16,
    backgroundColor: theme.colors.card,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.divider,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  backButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: theme.colors.divider,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  headerSubtitle: {
    fontSize: 13,
    color: theme.colors.text.secondary,
  },
  searchContainer: {
    position: 'relative',
    marginBottom: 12,
  },
  searchIcon: {
    position: 'absolute',
    left: 12,
    top: 12,
    zIndex: 1,
  },
  searchInput: {
    width: '100%',
    paddingLeft: 40,
    paddingRight: 16,
    paddingVertical: 10,
    backgroundColor: theme.colors.background,
    borderRadius: 12,
    fontSize: 14,
    color: theme.colors.text.primary,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  filterContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  filterButtonInactive: {
    backgroundColor: theme.colors.divider,
  },
  filterButtonActiveAll: {
    backgroundColor: theme.colors.primary,
  },
  filterButtonActivePending: {
    backgroundColor: theme.colors.warningDark,
  },
  filterButtonActiveVerified: {
    backgroundColor: theme.colors.success,
  },
  filterButtonText: {
    fontSize: 12,
    fontWeight: '500',
  },
  filterButtonTextActive: {
    color: theme.colors.text.white,
  },
  filterButtonTextInactive: {
    color: theme.colors.text.secondary,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 96,
    gap: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: theme.colors.card,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: theme.colors.divider,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 11,
    color: theme.colors.text.secondary,
  },
  listContainer: {
    gap: 8,
  },
  emptyState: {
    backgroundColor: theme.colors.card,
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
  },
  emptyIcon: {
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 15,
    color: theme.colors.text.secondary,
  },
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.colors.divider,
    overflow: 'hidden',
  },
  cardHeader: {
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  cardInfo: {
    flex: 1,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  cardSubtitle: {
    fontSize: 13,
    color: theme.colors.text.secondary,
    marginBottom: 4,
  },
  cardMeta: {
    fontSize: 12,
    color: theme.colors.text.tertiary,
  },
  expandButton: {
    padding: 4,
  },
  expandedContent: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: theme.colors.divider,
    backgroundColor: theme.colors.background,
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 6,
    alignItems: 'center',
  },
  infoLabel: {
    width: 60,
    fontSize: 13,
    color: theme.colors.text.secondary,
  },
  infoValue: {
    flex: 1,
    fontSize: 13,
    color: theme.colors.text.primary,
    fontWeight: '500',
  },
  copyButton: {
    padding: 4,
  },
  verificationLinkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: theme.colors.card,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.primary,
    marginBottom: 16,
    justifyContent: 'center',
  },
  verificationLinkText: {
    color: theme.colors.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  credentialsList: {
    gap: 8,
  },
  credentialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 10,
    borderRadius: 8,
  },
  credentialInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  credentialText: {
    fontSize: 13,
    color: theme.colors.text.primary,
    fontWeight: '500',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
    borderRadius: 8,
    gap: 6,
  },
  actionButtonText: {
    color: theme.colors.text.white,
    fontSize: 13,
    fontWeight: '600',
  },
  statusBox: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  statusBoxText: {
    fontSize: 13,
    lineHeight: 18,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    gap: 4,
  },
  badgeVerified: {
    backgroundColor: theme.colors.successLight,
  },
  badgePending: {
    backgroundColor: theme.colors.warningLight,
  },
  badgeRejected: {
    backgroundColor: theme.colors.dangerLight,
  },
  badgeTextVerified: {
    fontSize: 11,
    fontWeight: '500',
    color: theme.colors.successDark,
  },
  badgeTextPending: {
    fontSize: 11,
    fontWeight: '500',
    color: theme.colors.warningDark,
  },
  badgeTextRejected: {
    fontSize: 11,
    fontWeight: '500',
    color: theme.colors.dangerDark,
  },
  infoNote: {
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    padding: 12,
    marginTop: 8,
  },
  infoNoteText: {
    fontSize: 12,
    color: theme.colors.info,
    lineHeight: 18,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalContent: {
    backgroundColor: theme.colors.card,
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 340,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 13,
    color: theme.colors.text.secondary,
    marginBottom: 16,
  },
  reasonInput: {
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 12,
    padding: 12,
    height: 100,
    fontSize: 14,
    color: theme.colors.text.primary,
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  modalCancelButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: theme.colors.divider,
  },
  modalCancelButtonText: {
    color: theme.colors.text.secondary,
    fontSize: 13,
    fontWeight: '600',
  },
  modalRejectButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: theme.colors.dangerDark,
  },
  modalRejectButtonText: {
    color: theme.colors.text.white,
    fontSize: 13,
    fontWeight: '600',
  },
});
