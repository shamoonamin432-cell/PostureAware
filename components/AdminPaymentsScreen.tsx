import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet, Modal, Alert, Platform, StatusBar, ActivityIndicator, RefreshControl } from 'react-native';
import { ArrowLeft, Search, Download, DollarSign, TrendingUp, CreditCard, CheckCircle, Clock, XCircle, Filter, User, Calendar } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../config/api';

interface AdminPaymentsScreenProps {
  onBack: () => void;
}

interface Payment {
  id: string;
  user: string;
  amount: number;
  status: 'completed' | 'pending' | 'failed' | 'refunded';
  method: string;
  date: string;
  time: string;
  plan: string;
  userEmail?: string;
  cancellationReason?: string;
  refundDate?: string;
}

export default function AdminPaymentsScreen({ onBack }: AdminPaymentsScreenProps) {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefresh] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'completed' | 'pending' | 'failed' | 'refunded'>('all');
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [revenueStats, setRevenueStats] = useState({
    totalRevenue: 0,
    monthlyRevenue: []
  });

  const fetchPayments = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (!token) return;

      const [paymentsRes, revenueRes] = await Promise.all([
        fetch(`${API_URL}/admin/payments`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch(`${API_URL}/admin/revenue`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      if (paymentsRes.ok && revenueRes.ok) {
        const paymentsData = await paymentsRes.json();
        const revenueData = await revenueRes.json();

        // Map backend data to frontend Payment interface
        const mappedPayments: Payment[] = paymentsData.map((p: any) => ({
          id: p._id,
          user: p.user?.name || 'Unknown User',
          userEmail: p.user?.email,
          amount: p.amount,
          status: p.paymentStatus === 'success' ? 'completed' : 
                  p.paymentStatus === 'refunded' ? 'refunded' :
                  p.paymentStatus === 'failed' ? 'failed' : 'pending',
          method: p.paymentMethod || 'Stripe',
          date: new Date(p.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          time: new Date(p.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          plan: p.description || 'Consultation/Subscription'
        }));

        setPayments(mappedPayments);
        setRevenueStats(revenueData);
      }
    } catch (error) {
      console.error('Error fetching payments:', error);
      Alert.alert('Error', 'Failed to load payment data');
    } finally {
      setLoading(false);
      setRefresh(false);
    }
  }, []);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const onRefresh = () => {
    setRefresh(true);
    fetchPayments();
  };

  const filteredPayments = payments.filter(payment => {
    const matchesSearch = payment.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         payment.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterStatus === 'all' || payment.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const totalRevenue = payments.filter(p => p.status === 'completed').reduce((sum, p) => sum + p.amount, 0);
  const pendingAmount = payments.filter(p => p.status === 'pending').reduce((sum, p) => sum + p.amount, 0);
  const failedAmount = payments.filter(p => p.status === 'failed').reduce((sum, p) => sum + p.amount, 0);

  const handleExport = () => {
    Alert.alert('Export', 'Exporting payment data...\n(Console: Export payments as CSV/PDF)');
    console.log('Export payments as CSV/PDF');
  };

  const handleRefund = (id: string) => {
    Alert.alert('Refund Processed', `Refund for payment ${id} has been initiated.`);
    // In a real app, call API to process refund here
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <TouchableOpacity onPress={onBack} style={styles.backButton}>
              <ArrowLeft size={20} color="#0F172A" />
            </TouchableOpacity>
            <View style={styles.headerTitleContainer}>
              <Text style={styles.headerTitle}>Payment Management</Text>
              <Text style={styles.headerSubtitle}>Track and manage all transactions</Text>
            </View>
            <TouchableOpacity onPress={handleExport} style={styles.exportButton}>
              <Download size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          {/* Search Bar */}
          <View style={styles.searchContainer}>
            <Search size={18} color="#94A3B8" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search payments..."
              placeholderTextColor="#94A3B8"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          {/* Filter Tabs */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterContainer}>
            {(['all', 'completed', 'pending', 'failed', 'refunded'] as const).map((status) => (
              <TouchableOpacity
                key={status}
                onPress={() => setFilterStatus(status)}
                style={[
                  styles.filterTab,
                  filterStatus === status ? styles.filterTabActive : styles.filterTabInactive
                ]}
              >
                <Text style={[
                  styles.filterTabText,
                  filterStatus === status ? styles.filterTabTextActive : styles.filterTabTextInactive
                ]}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Main Content */}
        <ScrollView 
          style={styles.content} 
          contentContainerStyle={styles.contentContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#2563EB']} />
          }
        >
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#2563EB" />
              <Text style={styles.loadingText}>Loading live payments...</Text>
            </View>
          ) : (
            <>
              {/* Revenue Stats */}
              <View style={styles.statsGrid}>
                <View style={[styles.statCard, { backgroundColor: '#16a34a' }]}>
                  <DollarSign size={18} color="white" style={styles.statIcon} />
                  <Text style={styles.statValue}>PKR {totalRevenue.toLocaleString()}</Text>
                  <Text style={styles.statLabel}>Completed</Text>
                </View>
                <View style={[styles.statCard, { backgroundColor: '#ca8a04' }]}>
                  <Clock size={18} color="white" style={styles.statIcon} />
                  <Text style={styles.statValue}>PKR {pendingAmount.toLocaleString()}</Text>
                  <Text style={styles.statLabel}>Pending</Text>
                </View>
                <View style={[styles.statCard, { backgroundColor: '#dc2626' }]}>
                  <XCircle size={18} color="white" style={styles.statIcon} />
                  <Text style={styles.statValue}>PKR {failedAmount.toLocaleString()}</Text>
                  <Text style={styles.statLabel}>Failed</Text>
                </View>
              </View>

              {/* Monthly Overview */}
              <View style={styles.overviewCard}>
                <View style={styles.overviewHeader}>
                  <Text style={styles.overviewTitle}>
                    {new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' })} Overview
                  </Text>
                  <TrendingUp size={16} color="#16a34a" />
                </View>
                <Text style={styles.overviewValue}>PKR {revenueStats.totalRevenue.toLocaleString()}</Text>
                <Text style={styles.overviewGrowth}>Total Live Revenue</Text>
              </View>

              {/* Payment List */}
              <View>
                <Text style={styles.sectionTitle}>
                  {searchQuery ? 'Search Results' : 'Recent Transactions'} ({filteredPayments.length})
                </Text>
                <View style={styles.paymentList}>
                  {filteredPayments.length === 0 ? (
                    <View style={styles.emptyState}>
                      <CreditCard size={48} color="#CBD5E1" />
                      <Text style={styles.emptyStateText}>No payments found</Text>
                    </View>
                  ) : (
                    filteredPayments.map((payment) => (
                      <View key={payment.id} style={styles.paymentCard}>
                        <View style={styles.paymentHeader}>
                          <View style={styles.paymentInfo}>
                            <View style={styles.paymentUserRow}>
                              <Text style={styles.paymentUser}>{payment.user}</Text>
                              {payment.status === 'completed' && <CheckCircle size={14} color="#16a34a" />}
                              {payment.status === 'pending' && <Clock size={14} color="#ca8a04" />}
                              {payment.status === 'failed' && <XCircle size={14} color="#dc2626" />}
                              {payment.status === 'refunded' && <XCircle size={14} color="#dc2626" />}
                            </View>
                            <Text style={styles.paymentId}>{payment.id}</Text>
                            <Text style={styles.paymentPlan}>{payment.plan}</Text>
                          </View>
                          <View style={styles.paymentAmountContainer}>
                            <Text style={styles.paymentAmount}>PKR {payment.amount.toLocaleString()}</Text>
                            <Text style={styles.paymentMethod}>{payment.method}</Text>
                          </View>
                        </View>

                        <View style={styles.paymentFooter}>
                          <Text style={styles.paymentDate}>
                            {payment.date} • {payment.time}
                          </Text>
                          <View style={styles.paymentActions}>
                            <TouchableOpacity
                              onPress={() => setSelectedPayment(payment)}
                              style={styles.detailsButton}
                            >
                              <Text style={styles.detailsButtonText}>Details</Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                      </View>
                    ))
                  )}
                </View>
              </View>
            </>
          )}
        </ScrollView>

        {/* Payment Detail Modal */}
        <Modal
          visible={!!selectedPayment}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setSelectedPayment(null)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Payment Details</Text>
              
              <ScrollView style={styles.modalScroll}>
                <View style={styles.modalRow}>
                  <Text style={styles.modalLabel}>Transaction ID</Text>
                  <Text style={styles.modalValue}>{selectedPayment?.id}</Text>
                </View>

                <View style={styles.modalRow}>
                  <Text style={styles.modalLabel}>Customer</Text>
                  <Text style={styles.modalValue}>{selectedPayment?.user}</Text>
                  {selectedPayment?.userEmail && (
                    <Text style={styles.modalSubValue}>{selectedPayment?.userEmail}</Text>
                  )}
                </View>

                <View style={styles.modalRow}>
                  <Text style={styles.modalLabel}>Plan</Text>
                  <Text style={styles.modalValue}>{selectedPayment?.plan}</Text>
                </View>

                <View style={styles.modalRow}>
                  <Text style={styles.modalLabel}>Amount</Text>
                  <Text style={styles.modalAmount}>PKR {selectedPayment?.amount.toLocaleString()}</Text>
                </View>

                <View style={styles.modalRow}>
                  <Text style={styles.modalLabel}>Payment Method</Text>
                  <Text style={styles.modalValue}>{selectedPayment?.method}</Text>
                </View>

                <View style={styles.modalRow}>
                  <Text style={styles.modalLabel}>Transaction Date</Text>
                  <Text style={styles.modalValue}>
                    {selectedPayment?.date} at {selectedPayment?.time}
                  </Text>
                </View>

                <View style={styles.modalRow}>
                  <Text style={styles.modalLabel}>Status</Text>
                  <View style={[
                    styles.statusBadge,
                    selectedPayment?.status === 'completed' ? styles.statusBadgeSuccess :
                    selectedPayment?.status === 'pending' ? styles.statusBadgeWarning :
                    selectedPayment?.status === 'refunded' ? styles.statusBadgeError :
                    styles.statusBadgeDefault
                  ]}>
                    <Text style={[
                      styles.statusText,
                      selectedPayment?.status === 'completed' ? styles.statusTextSuccess :
                      selectedPayment?.status === 'pending' ? styles.statusTextWarning :
                      selectedPayment?.status === 'refunded' ? styles.statusTextError :
                      styles.statusTextDefault
                    ]}>
                      {selectedPayment?.status ? selectedPayment.status.charAt(0).toUpperCase() + selectedPayment.status.slice(1) : ''}
                    </Text>
                  </View>
                </View>

                {/* Cancellation Reason Section */}
                {selectedPayment?.status === 'refunded' && selectedPayment?.cancellationReason && (
                  <View>
                    <View style={styles.divider} />
                    
                    <View style={styles.cancellationBox}>
                      <View style={styles.cancellationHeader}>
                        <XCircle size={16} color="#dc2626" />
                        <Text style={styles.cancellationTitle}>Cancellation Information</Text>
                      </View>
                      
                      <View style={styles.cancellationContent}>
                        <Text style={styles.cancellationLabel}>Reason for Cancellation:</Text>
                        <Text style={styles.cancellationReason}>{selectedPayment.cancellationReason}</Text>
                        
                        {selectedPayment.refundDate && (
                          <Text style={styles.refundDate}>
                            Refunded on: {selectedPayment.refundDate}
                          </Text>
                        )}
                      </View>
                    </View>
                  </View>
                )}
              </ScrollView>

              <View style={styles.modalActions}>
                <TouchableOpacity
                  onPress={() => setSelectedPayment(null)}
                  style={styles.modalCloseButton}
                >
                  <Text style={styles.modalCloseButtonText}>Close</Text>
                </TouchableOpacity>
                {selectedPayment?.status === 'completed' && (
                  <TouchableOpacity
                    onPress={() => {
                      handleRefund(selectedPayment.id);
                      setSelectedPayment(null);
                    }}
                    style={styles.modalRefundButton}
                  >
                    <Text style={styles.modalRefundButtonText}>Process Refund</Text>
                  </TouchableOpacity>
                )}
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
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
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
    backgroundColor: '#F1F5F9', // hover effect simulation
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
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: '#2563EB',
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
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    fontSize: 14,
    color: '#0F172A',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  filterContainer: {
    paddingBottom: 4,
    gap: 8,
  },
  filterTab: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  filterTabActive: {
    backgroundColor: '#2563EB',
  },
  filterTabInactive: {
    backgroundColor: '#F1F5F9',
  },
  filterTabText: {
    fontSize: 12,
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
    paddingBottom: 96, // space for bottom area if needed
    gap: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  statCard: {
    flex: 1,
    borderRadius: 12,
    padding: 12,
  },
  statIcon: {
    marginBottom: 4,
    opacity: 0.8,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  statLabel: {
    fontSize: 10,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  overviewCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  overviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  overviewTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  overviewValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 4,
  },
  overviewGrowth: {
    fontSize: 12,
    color: '#16a34a',
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 8,
  },
  paymentList: {
    gap: 8,
  },
  paymentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  paymentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  paymentInfo: {
    flex: 1,
  },
  paymentUserRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  paymentUser: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0F172A',
  },
  paymentId: {
    fontSize: 11,
    color: '#64748B',
    marginBottom: 4,
  },
  paymentPlan: {
    fontSize: 12,
    color: '#64748B',
  },
  paymentAmountContainer: {
    alignItems: 'flex-end',
  },
  paymentAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  paymentMethod: {
    fontSize: 11,
    color: '#64748B',
  },
  paymentFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  paymentDate: {
    fontSize: 11,
    color: '#64748B',
  },
  paymentActions: {
    flexDirection: 'row',
    gap: 8,
  },
  detailsButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#2563EB',
    borderRadius: 6,
  },
  detailsButtonText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  refundButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#FEF2F2',
    borderRadius: 6,
  },
  refundButtonText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#DC2626',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 350,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 16,
  },
  modalScroll: {
    marginBottom: 16,
  },
  modalRow: {
    marginBottom: 12,
  },
  modalLabel: {
    fontSize: 11,
    color: '#64748B',
    marginBottom: 4,
  },
  modalValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#0F172A',
  },
  modalSubValue: {
    fontSize: 12,
    color: '#64748B',
  },
  modalAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  statusBadgeSuccess: {
    backgroundColor: '#DCFCE7',
  },
  statusBadgeWarning: {
    backgroundColor: '#FEF9C3',
  },
  statusBadgeError: {
    backgroundColor: '#FEE2E2',
  },
  statusBadgeDefault: {
    backgroundColor: '#F1F5F9',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  statusTextSuccess: {
    color: '#16A34A',
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#64748B',
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAF9',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    borderStyle: 'dashed',
  },
  emptyStateText: {
    marginTop: 12,
    fontSize: 14,
    color: '#94A3B8',
  },
  statusTextWarning: {
    color: '#CA8A04',
  },
  statusTextError: {
    color: '#DC2626',
  },
  statusTextDefault: {
    color: '#64748B',
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 16,
  },
  cancellationBox: {
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#FEE2E2',
  },
  cancellationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  cancellationTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#DC2626',
  },
  cancellationContent: {
    gap: 4,
  },
  cancellationLabel: {
    fontSize: 11,
    color: '#64748B',
  },
  cancellationReason: {
    fontSize: 13,
    color: '#0F172A',
  },
  refundDate: {
    fontSize: 11,
    color: '#16A34A',
    marginTop: 4,
    fontWeight: '500',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  modalCloseButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
  },
  modalCloseButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748B',
  },
  modalRefundButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#2563EB',
    borderRadius: 8,
  },
  modalRefundButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#FFFFFF',
  },
});
