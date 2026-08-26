import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Modal,
  Alert,
  SafeAreaView,
  Platform,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import { ArrowLeft, Search, CheckCircle, XCircle, Clock, AlertCircle, DollarSign } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../config/api';

interface AdminCancellationsScreenProps {
  onBack: () => void;
}

interface CancellationRequest {
  _id: string;
  appointmentId: string;
  patientName: string;
  patientEmail: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  refundAmount?: number;
}

export default function AdminCancellationsScreen({ onBack }: AdminCancellationsScreenProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [selectedRequest, setSelectedRequest] = useState<CancellationRequest | null>(null);

  // Reject Modal State
  const [rejectModalVisible, setRejectModalVisible] = useState(false);
  const [requestToReject, setRequestToReject] = useState<CancellationRequest | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [requests, setRequests] = useState<CancellationRequest[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('authToken');
      if (!token) {
        setLoading(false);
        return;
      }
      // Use the new appointment cancellations endpoint
      const response = await fetch(`${API_URL}/appointments/admin/cancellations`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!response.ok) {
        setLoading(false);
        return;
      }
      const result = await response.json();

      if (result.success && Array.isArray(result.data)) {
        const mapped: CancellationRequest[] = result.data.map((item: any) => ({
          _id: item._id,
          appointmentId: item._id, // Use appointment ID
          patientName: item.userId?.name || 'Unknown',
          patientEmail: item.userId?.email || '',
          reason: item.cancellationReason || 'No reason provided',
          status: item.refundStatus === 'refunded' ? 'approved' : 'rejected', // Map to UI status
          createdAt: item.cancelledAt,
          refundAmount: item.refundAmount,
          refundPercentage: item.refundPercentage,
          refundStatus: item.refundStatus
        }));
        setRequests(mapped);
      }
    } catch {
      // Silent fail for now
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const filteredRequests = requests.filter(request => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      request.patientName.toLowerCase().includes(query) ||
      request.appointmentId.toLowerCase().includes(query);
    const matchesFilter = filterStatus === 'all' || request.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const pendingCount = requests.filter(r => r.status === 'pending').length;
  const totalRefunded = requests
    .filter(r => r.status === 'approved' && typeof r.refundAmount === 'number')
    .reduce((sum, r) => sum + (r.refundAmount || 0), 0);

  // Removed status modification logic since admin is view-only
  const getStatusColor = (status: string, refundStatus?: string) => {
    if (refundStatus === 'refunded') return '#4CAF50';
    if (refundStatus === 'not_refunded') return '#9E9E9E'; // or red if you prefer
    if (status === 'approved') return '#4CAF50';
    if (status === 'rejected') return '#EF4444';
    return '#F59E0B';
  };

  const getStatusText = (status: string, refundStatus?: string) => {
    if (refundStatus === 'refunded') return 'Refunded';
    if (refundStatus === 'not_refunded') return 'No Refund';
    if (status === 'approved') return 'Refunded';
    if (status === 'rejected') return 'Rejected';
    return 'Pending';
  };

  const handleApproveRefund = async (request: CancellationRequest) => {
    // Disabled for automatic system
    Alert.alert('System Info', 'Refunds are processed automatically by the system. Manual approval is disabled.');
  };

  const handleRejectRefund = (request: CancellationRequest) => {
    // Disabled for automatic system
    Alert.alert('System Info', 'Cancellations are processed automatically. Manual rejection is disabled.');
  };

  const confirmReject = async () => {
    // Disabled
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <TouchableOpacity
              onPress={onBack}
              style={styles.backButton}
            >
              <ArrowLeft size={20} color="#0F172A" />
            </TouchableOpacity>
            <View style={styles.headerTextContainer}>
              <Text style={styles.headerTitle}>Cancellation Requests</Text>
              <Text style={styles.headerSubtitle}>Manage appointment cancellations & refunds</Text>
            </View>
          </View>

          {/* Search Bar */}
          <View style={styles.searchContainer}>
            <Search size={18} color="#94A3B8" style={styles.searchIcon} />
            <TextInput
              placeholder="Search by patient name or ID..."
              placeholderTextColor="#94A3B8"
              value={searchQuery}
              onChangeText={setSearchQuery}
              style={styles.searchInput}
            />
          </View>

          {/* Filter Tabs */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterContainer}
          >
            {(['all', 'pending', 'approved', 'rejected'] as const).map((status) => (
              <TouchableOpacity
                key={status}
                onPress={() => setFilterStatus(status)}
                style={[
                  styles.filterButton,
                  filterStatus === status ? styles.filterButtonActive : styles.filterButtonInactive
                ]}
              >
                <Text style={[
                  styles.filterButtonText,
                  filterStatus === status ? styles.filterButtonTextActive : styles.filterButtonTextInactive
                ]}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Main Content */}
        <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
          {/* Stats Cards */}
          <View style={styles.statsGrid}>
            <LinearGradient
              colors={['#EAB308', '#CA8A04']} // yellow-500 to yellow-600
              style={styles.statsCard}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Clock size={18} color="white" style={styles.statsIcon} />
              <Text style={styles.statsValue}>{pendingCount}</Text>
              <Text style={styles.statsLabel}>Pending</Text>
            </LinearGradient>

            <LinearGradient
              colors={['#F97316', '#EA580C']} // orange-500 to orange-600
              style={styles.statsCard}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <DollarSign size={18} color="white" style={styles.statsIcon} />
              <Text style={styles.statsValue}>PKR {totalRefunded.toLocaleString()}</Text>
              <Text style={styles.statsLabel}>Total Refunded</Text>
            </LinearGradient>
          </View>

          {/* Cancellation Requests List */}
          <View style={styles.listContainer}>
            <Text style={styles.sectionTitle}>
              {filterStatus === 'all' ? 'All Requests' : `${filterStatus.charAt(0).toUpperCase() + filterStatus.slice(1)} Requests`}
            </Text>

            <View style={styles.requestsList}>
              {loading && (
                <View style={styles.emptyState}>
                  <ActivityIndicator size="large" color="#2563EB" />
                </View>
              )}
              {!loading && filteredRequests.map((request) => (
                <View key={request._id} style={styles.requestCard}>
                  <View style={styles.requestHeader}>
                    <View style={styles.requestInfo}>
                      <View style={styles.patientRow}>
                        <Text style={styles.patientName}>{request.patientName}</Text>
                        {request.status === 'pending' && <Clock size={14} color="#D97706" style={styles.statusIcon} />}
                        {request.status === 'approved' && <CheckCircle size={14} color="#16A34A" style={styles.statusIcon} />}
                        {request.status === 'rejected' && <XCircle size={14} color="#DC2626" style={styles.statusIcon} />}
                      </View>
                      <Text style={styles.requestId}>{request.appointmentId}</Text>
                      <Text style={styles.appointmentInfo}>
                        Requested: {formatDate(request.createdAt)}
                      </Text>
                      <View style={styles.reasonContainer}>
                        <Text style={styles.reasonLabel}>Reason:</Text>
                        <Text style={styles.reasonText}>{request.reason}</Text>
                      </View>
                    </View>

                    <View style={styles.amountContainer}>
                      <Text style={styles.amountText}>
                        {typeof request.refundAmount === 'number'
                          ? `PKR ${request.refundAmount.toLocaleString()}`
                          : 'Amount: N/A'}
                      </Text>
                      <View style={[
                        styles.statusBadge,
                        request.status === 'pending' ? styles.statusBadgePending :
                          request.status === 'approved' ? styles.statusBadgeApproved :
                            styles.statusBadgeRejected
                      ]}>
                        <Text style={[
                          styles.statusText,
                          request.status === 'pending' ? styles.statusTextPending :
                            request.status === 'approved' ? styles.statusTextApproved :
                              styles.statusTextRejected
                        ]}>
                          {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                        </Text>
                      </View>
                    </View>
                  </View>

                  <View style={styles.cardActions}>
                    <Text style={styles.requestedDate}>
                      Last update: {formatDate(request.createdAt)}
                    </Text>
                    {request.status === 'pending' ? (
                      <View style={styles.actionButtons}>
                        <Text style={{ color: '#64748B', fontStyle: 'italic', fontSize: 12 }}>
                          This request is processed automatically by the system.
                        </Text>
                      </View>
                    ) : (
                      <TouchableOpacity
                        onPress={() => setSelectedRequest(request)}
                        style={styles.viewDetailsButton}
                      >
                        <Text style={styles.viewDetailsButtonText}>View Details</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              ))}

              {!loading && filteredRequests.length === 0 && (
                <View style={styles.emptyState}>
                  <AlertCircle size={48} color="#CBD5E1" style={styles.emptyIcon} />
                  <Text style={styles.emptyText}>No cancellation requests found</Text>
                </View>
              )}
            </View>
          </View>
        </ScrollView>

        {/* Detail Modal */}
        <Modal
          visible={!!selectedRequest}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setSelectedRequest(null)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Cancellation Details</Text>

              {selectedRequest && (
                <ScrollView style={styles.modalBody}>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Cancellation ID</Text>
                    <Text style={styles.detailValue}>{selectedRequest._id}</Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Patient</Text>
                    <Text style={styles.detailValue}>{selectedRequest.patientName}</Text>
                    <Text style={styles.detailSubValue}>{selectedRequest.patientEmail}</Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Appointment ID</Text>
                    <Text style={styles.detailValue}>{selectedRequest.appointmentId}</Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Cancellation Reason</Text>
                    <Text style={styles.detailValue}>{selectedRequest.reason}</Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Refund Amount</Text>
                    <Text style={styles.amountValue}>
                      {typeof selectedRequest.refundAmount === 'number'
                        ? `PKR ${selectedRequest.refundAmount.toLocaleString()}`
                        : 'Not processed'}
                    </Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Status</Text>
                    <View style={[
                      styles.statusBadge,
                      { alignSelf: 'flex-start', marginTop: 4 },
                      selectedRequest.status === 'approved' ? styles.statusBadgeApproved : styles.statusBadgeRejected
                    ]}>
                      <Text style={[
                        styles.statusText,
                        selectedRequest.status === 'approved' ? styles.statusTextApproved : styles.statusTextRejected
                      ]}>
                        {selectedRequest.status.charAt(0).toUpperCase() + selectedRequest.status.slice(1)}
                      </Text>
                    </View>
                  </View>
                </ScrollView>
              )}

              <TouchableOpacity
                onPress={() => setSelectedRequest(null)}
                style={styles.closeButton}
              >
                <Text style={styles.closeButtonText}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* Reject Modal */}
        <Modal
          visible={rejectModalVisible}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setRejectModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Reject Refund Request</Text>
              <Text style={styles.modalSubtitle}>Please enter a reason for rejecting this refund request.</Text>

              <TextInput
                style={styles.rejectInput}
                multiline
                numberOfLines={4}
                placeholder="Reason for rejection..."
                value={rejectReason}
                onChangeText={setRejectReason}
                textAlignVertical="top"
              />

              <View style={styles.modalActions}>
                <TouchableOpacity
                  onPress={() => setRejectModalVisible(false)}
                  style={styles.modalCancelButton}
                >
                  <Text style={styles.modalCancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={confirmReject}
                  style={styles.modalConfirmButton}
                >
                  <Text style={styles.modalConfirmButtonText}>Reject Request</Text>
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
    backgroundColor: '#F8FAFC',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    padding: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  backButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: '#F8FAFC', // light gray hover effect simulation
    marginRight: 12,
  },
  headerTextContainer: {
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 12,
    paddingHorizontal: 12,
    height: 44,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#0F172A',
    height: '100%',
  },
  filterContainer: {
    paddingBottom: 4,
    flexDirection: 'row',
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 9999,
    marginRight: 8,
  },
  filterButtonInactive: {
    backgroundColor: '#F1F5F9',
  },
  filterButtonActive: {
    backgroundColor: '#EA580C', // orange-600
  },
  filterButtonText: {
    fontSize: 12,
    fontWeight: '500',
  },
  filterButtonTextInactive: {
    color: '#64748B',
  },
  filterButtonTextActive: {
    color: 'white',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 96,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  statsCard: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
  },
  statsIcon: {
    marginBottom: 4,
    opacity: 0.8,
  },
  statsValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  statsLabel: {
    fontSize: 10,
    color: 'white',
    opacity: 0.9,
  },
  listContainer: {
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 8,
  },
  requestsList: {
    gap: 8,
  },
  requestCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    marginBottom: 8,
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  requestInfo: {
    flex: 1,
    marginRight: 8,
  },
  patientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  patientName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0F172A',
    marginRight: 8,
  },
  statusIcon: {
    // 
  },
  requestId: {
    fontSize: 11,
    color: '#64748B',
    marginBottom: 4,
  },
  physioName: {
    fontSize: 12,
    color: '#0F172A',
    marginBottom: 4,
  },
  boldText: {
    fontWeight: '500',
  },
  appointmentInfo: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 8,
  },
  reasonContainer: {
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 8,
  },
  reasonLabel: {
    fontSize: 11,
    color: '#64748B',
    marginBottom: 4,
  },
  reasonText: {
    fontSize: 12,
    color: '#0F172A',
  },
  amountContainer: {
    alignItems: 'flex-end',
  },
  amountText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 4,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 9999,
  },
  statusBadgePending: {
    backgroundColor: '#FEF9C3', // yellow-100
  },
  statusBadgeApproved: {
    backgroundColor: '#DCFCE7', // green-100
  },
  statusBadgeRejected: {
    backgroundColor: '#FEE2E2', // red-100
  },
  statusText: {
    fontSize: 11,
    fontWeight: '500',
  },
  statusTextPending: {
    color: '#A16207', // yellow-700
  },
  statusTextApproved: {
    color: '#15803D', // green-700
  },
  statusTextRejected: {
    color: '#B91C1C', // red-700
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  requestedDate: {
    fontSize: 11,
    color: '#64748B',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  rejectButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#FEF2F2', // red-50
    borderRadius: 6,
  },
  rejectButtonText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#DC2626', // red-600
  },
  approveButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#16A34A', // green-600
    borderRadius: 6,
  },
  approveButtonText: {
    fontSize: 11,
    fontWeight: '500',
    color: 'white',
  },
  viewDetailsButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#2563EB',
    borderRadius: 6,
  },
  viewDetailsButtonText: {
    fontSize: 11,
    fontWeight: '500',
    color: 'white',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyIcon: {
    marginBottom: 12,
  },
  emptyText: {
    color: '#64748B',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 350,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 16,
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 16,
  },
  modalBody: {
    maxHeight: 400,
    marginBottom: 16,
  },
  detailItem: {
    marginBottom: 12,
  },
  detailLabel: {
    fontSize: 11,
    color: '#64748B',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 14,
    color: '#0F172A',
    fontWeight: '500',
  },
  detailSubValue: {
    fontSize: 12,
    color: '#64748B',
  },
  amountValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#16A34A',
  },
  closeButton: {
    width: '100%',
    paddingVertical: 12,
    backgroundColor: '#2563EB',
    borderRadius: 10,
    alignItems: 'center',
  },
  closeButtonText: {
    color: 'white',
    fontWeight: '500',
  },
  rejectInput: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    padding: 12,
    height: 100,
    marginBottom: 16,
    textAlignVertical: 'top',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  modalCancelButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
  },
  modalCancelButtonText: {
    color: '#64748B',
    fontWeight: '500',
  },
  modalConfirmButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#DC2626',
    borderRadius: 8,
  },
  modalConfirmButtonText: {
    color: 'white',
    fontWeight: '500',
  },
});
