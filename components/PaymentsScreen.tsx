import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Modal, Alert, SafeAreaView, Platform, StatusBar, TextInput } from 'react-native';
import { ArrowLeft, CreditCard, CheckCircle, Clock, Download, DollarSign, X } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../config/api';


interface PaymentsScreenProps {
  onBack: () => void;
}

interface Payment {
  id: string;
  type: 'appointment' | 'premium';
  description: string;
  amount: number;
  date: string;
  status: 'completed' | 'pending' | 'failed';
  paymentMethod?: string;
}

export default function PaymentsScreen({ onBack }: PaymentsScreenProps) {
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentType, setPaymentType] = useState<'appointment' | 'premium'>('appointment');
  const [paymentHistory, setPaymentHistory] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(false);

  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardHolderName, setCardHolderName] = useState('');


  const fetchPaymentHistory = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('authToken');
      if (!token) {
        setPaymentHistory([]);
        return;
      }

      const response = await fetch(`${API_URL}/payments/my`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        setPaymentHistory([]);
        return;
      }

      const json = await response.json();
      const items = Array.isArray(json.data) ? json.data : [];

      const mapped: Payment[] = items.map((item: any) => ({
        id: item._id,
        type: 'premium',
        description: item.subscriptionPlan?.name || 'Subscription Payment',
        amount: item.amount,
        date: item.createdAt,
        status:
          item.paymentStatus === 'success'
            ? 'completed'
            : item.paymentStatus === 'pending'
              ? 'pending'
              : 'failed',
        paymentMethod: item.paymentMethod,
      }));

      setPaymentHistory(mapped);
    } catch {
      setPaymentHistory([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPaymentHistory();
  }, []);

  const handleDownloadReceipt = async (payment: Payment) => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (!token) {
        Alert.alert('Not logged in', 'Please log in again to view invoices.');
        return;
      }

      const response = await fetch(`${API_URL}/payments/invoices`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        Alert.alert('Error', 'Failed to load invoices.');
        return;
      }

      const json = await response.json();
      const invoices = Array.isArray(json.data) ? json.data : [];
      const invoice = invoices.find((inv: any) => inv.payment === payment.id);

      if (!invoice) {
        Alert.alert('Invoice not ready', 'No invoice is available yet for this payment.');
        return;
      }

      Alert.alert(
        'Invoice Details',
        `Invoice: ${invoice.invoiceNumber}\nAmount: ${invoice.amount}\nStatus: ${invoice.status}`
      );
    } catch {
      Alert.alert('Error', 'Unable to load invoice. Please try again.');
    }
  };

  const handlePayment = () => {
    if (!cardNumber || !expiryDate || !cvv || !cardHolderName) {
      Alert.alert('Missing Information', 'Please fill in all card details.');
      return;
    }

    const cleanCardNumber = cardNumber.replace(/\s/g, '');
    if (!/^\d{16}$/.test(cleanCardNumber)) {
      Alert.alert('Invalid Card', 'Card number must be 16 digits.');
      return;
    }

    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiryDate)) {
      Alert.alert('Invalid Date', 'Expiry date must be in MM/YY format.');
      return;
    }

    const [month, year] = expiryDate.split('/');
    const currentYear = new Date().getFullYear() % 100;
    const currentMonth = new Date().getMonth() + 1;

    if (parseInt(year) < currentYear || (parseInt(year) === currentYear && parseInt(month) < currentMonth)) {
      Alert.alert('Card Expired', 'The card has expired.');
      return;
    }

    if (!/^\d{3,4}$/.test(cvv)) {
      Alert.alert('Invalid CVV', 'CVV must be 3 or 4 digits.');
      return;
    }

    const initiate = async () => {
      try {
        const token = await AsyncStorage.getItem('authToken');
        if (!token) {
          Alert.alert('Not logged in', 'Please log in again to make a payment.');
          return;
        }

        const plansResponse = await fetch(`${API_URL}/plans`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!plansResponse.ok) {
          Alert.alert('Error', 'Failed to load subscription plans.');
          return;
        }

        const plansJson = await plansResponse.json();
        const plans = Array.isArray(plansJson.data) ? plansJson.data : [];

        if (!plans.length) {
          Alert.alert('Error', 'No subscription plans are available.');
          return;
        }

        const selectedPlan = plans[0];

        const paymentResponse = await fetch(`${API_URL}/payments/initiate`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            planId: selectedPlan._id,
            paymentMethod: 'card',
          }),
        });

        if (!paymentResponse.ok) {
          const errorText = await paymentResponse.text();
          Alert.alert('Error', errorText || 'Failed to start payment.');
          return;
        }

        await paymentResponse.json();

        Alert.alert('Success', 'Payment initiated successfully.');
        setShowPaymentModal(false);
        setCardNumber('');
        setExpiryDate('');
        setCvv('');
        setCardHolderName('');
        fetchPaymentHistory();
      } catch {
        Alert.alert('Error', 'Unable to connect to server. Please try again.');
      }
    };

    initiate();
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const totalSpent = paymentHistory
    .filter(p => p.status === 'completed')
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <ArrowLeft size={20} color="#0F172A" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Payments</Text>
        </View>

        {/* Content */}
        <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
          {/* Summary Card */}
          <LinearGradient
            colors={['#2563EB', '#1d4ed8']}
            style={styles.summaryCard}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.summaryHeader}>
              <View>
                <Text style={styles.summaryLabel}>Total Spent</Text>
                <Text style={styles.summaryAmount}>PKR {totalSpent.toLocaleString()}</Text>
              </View>
              <View style={styles.iconContainer}>
                <DollarSign size={24} color="#FFFFFF" />
              </View>
            </View>
            <View style={styles.actionButtons}>
              <TouchableOpacity
                onPress={() => {
                  setPaymentType('appointment');
                  setShowPaymentModal(true);
                }}
                style={styles.primaryActionButton}
              >
                <Text style={styles.primaryActionText}>Pay Appointment</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setPaymentType('premium');
                  setShowPaymentModal(true);
                }}
                style={styles.secondaryActionButton}
              >
                <Text style={styles.secondaryActionText}>Get Premium</Text>
              </TouchableOpacity>
            </View>
          </LinearGradient>

          {/* Payment History */}
          <View>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Payment History</Text>
              <TouchableOpacity>
                <Text style={styles.viewAllText}>View All</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.historyList}>
              {paymentHistory.map((payment) => (
                <View key={payment.id} style={styles.paymentCard}>
                  <View style={styles.paymentRow}>
                    <View style={styles.paymentInfo}>
                      <Text style={styles.paymentDescription}>{payment.description}</Text>
                      <Text style={styles.paymentDate}>{formatDate(payment.date)}</Text>
                      {payment.paymentMethod && (
                        <Text style={styles.paymentMethod}>{payment.paymentMethod}</Text>
                      )}
                    </View>
                    <View style={styles.paymentStatusContainer}>
                      <Text style={styles.paymentAmount}>PKR {payment.amount.toLocaleString()}</Text>
                      <View style={styles.statusBadge}>
                        {payment.status === 'completed' ? <CheckCircle size={12} color="#16A34A" /> :
                          payment.status === 'pending' ? <Clock size={12} color="#CA8A04" /> :
                            <CheckCircle size={12} color="#DC2626" />}
                        <Text style={[
                          styles.statusText,
                          payment.status === 'completed' ? styles.textGreen :
                            payment.status === 'pending' ? styles.textYellow :
                              styles.textRed
                        ]}>
                          {payment.status}
                        </Text>
                      </View>
                    </View>
                  </View>

                  {payment.status === 'completed' && (
                    <TouchableOpacity
                      style={styles.receiptButton}
                      onPress={() => handleDownloadReceipt(payment)}
                    >
                      <Download size={14} color="#64748B" />
                      <Text style={styles.receiptButtonText}>Download Receipt</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ))}
            </View>
          </View>
        </ScrollView>

        {/* Payment Modal */}
        <Modal
          visible={showPaymentModal}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setShowPaymentModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  {paymentType === 'appointment' ? 'Pay for Appointment' : 'Get Premium'}
                </Text>
                <TouchableOpacity onPress={() => setShowPaymentModal(false)}>
                  <X size={20} color="#64748B" />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.modalBody}>
                {paymentType === 'appointment' ? (
                  <View>
                    <Text style={styles.modalSubtitle}>
                      Select an upcoming appointment to pay for
                    </Text>
                    <View style={styles.appointmentList}>
                      <TouchableOpacity style={styles.appointmentItem}>
                        <Text style={styles.appointmentDoctor}>Dr. Sarah Mitchell</Text>
                        <Text style={styles.appointmentDetails}>Jan 5, 2026 • PKR 21,000</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={styles.appointmentItem}>
                        <Text style={styles.appointmentDoctor}>Dr. James Wilson</Text>
                        <Text style={styles.appointmentDetails}>Jan 8, 2026 • PKR 23,800</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ) : (
                  <View>
                    <Text style={styles.modalSubtitle}>
                      Unlock advanced analytics, unlimited reports, and priority support
                    </Text>
                    <LinearGradient
                      colors={['#2563EB', '#1d4ed8']}
                      style={styles.premiumCard}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                    >
                      <Text style={styles.premiumLabel}>Monthly Subscription</Text>
                      <Text style={styles.premiumPrice}>PKR 8,400</Text>
                      <Text style={styles.premiumPeriod}>per month</Text>
                    </LinearGradient>
                    <View style={styles.featuresList}>
                      {[
                        'Advanced posture analytics',
                        'Unlimited report exports',
                        'Priority customer support',
                        'Exclusive exercise library'
                      ].map((feature, index) => (
                        <View key={index} style={styles.featureItem}>
                          <CheckCircle size={16} color="#16A34A" />
                          <Text style={styles.featureText}>{feature}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                )}

                {/* Payment Method Selection */}
                <Text style={styles.sectionTitle}>Select Payment Method</Text>
                <View style={styles.paymentMethodsContainer}>
                  <View style={[styles.paymentMethodOption, styles.selectedPaymentMethod]}>
                    <CreditCard size={24} color="#2563EB" />
                    <Text style={[styles.paymentMethodText, styles.selectedPaymentMethodText]}>Card</Text>
                  </View>
                </View>

                {/* Card Details */}
                <View style={styles.cardDetails}>
                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Card Number</Text>
                    <TextInput
                      placeholder="0000 0000 0000 0000"
                      keyboardType="numeric"
                      value={cardNumber}
                      onChangeText={setCardNumber}
                      style={styles.input}
                      maxLength={16}
                    />
                  </View>
                  <View style={styles.row}>
                    <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                      <Text style={styles.inputLabel}>Expiry Date</Text>
                      <TextInput
                        placeholder="MM/YY"
                        value={expiryDate}
                        onChangeText={setExpiryDate}
                        style={styles.input}
                        maxLength={5}
                      />
                    </View>
                    <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
                      <Text style={styles.inputLabel}>CVV</Text>
                      <TextInput
                        placeholder="123"
                        keyboardType="numeric"
                        value={cvv}
                        onChangeText={setCvv}
                        style={styles.input}
                        maxLength={3}
                        secureTextEntry
                      />
                    </View>
                  </View>
                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Card Holder Name</Text>
                    <TextInput
                      placeholder="John Doe"
                      value={cardHolderName}
                      onChangeText={setCardHolderName}
                      style={styles.input}
                    />
                  </View>
                </View>
              </ScrollView>

              {/* Buttons */}
              <View style={styles.modalFooter}>
                <TouchableOpacity
                  onPress={() => setShowPaymentModal(false)}
                  style={styles.cancelButton}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handlePayment}
                  style={styles.payButton}
                >
                  <Text style={styles.payButtonText}>Pay Now</Text>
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
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1F5F9',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 40,
  },
  summaryCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },
  summaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  summaryLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 4,
  },
  summaryAmount: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  primaryActionButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  primaryActionText: {
    color: '#2563EB',
    fontSize: 14,
    fontWeight: '500',
  },
  secondaryActionButton: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  secondaryActionText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
  },
  viewAllText: {
    fontSize: 12,
    color: '#2563EB',
  },
  historyList: {
    gap: 12,
  },
  paymentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  paymentInfo: {
    flex: 1,
    marginRight: 12,
  },
  paymentDescription: {
    fontSize: 14,
    fontWeight: '500',
    color: '#0F172A',
    marginBottom: 4,
  },
  paymentDate: {
    fontSize: 12,
    color: '#64748B',
  },
  paymentMethod: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 4,
  },
  paymentStatusContainer: {
    alignItems: 'flex-end',
  },
  paymentAmount: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  textGreen: { color: '#16A34A' },
  textYellow: { color: '#CA8A04' },
  textRed: { color: '#DC2626' },
  receiptButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    marginTop: 12,
  },
  receiptButtonText: {
    fontSize: 12,
    color: '#64748B',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    padding: 16,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    maxHeight: '80%',
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  modalBody: {
    marginBottom: 16,
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 16,
  },
  appointmentList: {
    gap: 8,
    marginBottom: 16,
  },
  appointmentItem: {
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
  },
  appointmentDoctor: {
    fontSize: 14,
    fontWeight: '500',
    color: '#0F172A',
  },
  appointmentDetails: {
    fontSize: 12,
    color: '#64748B',
  },
  premiumCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  premiumLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 4,
  },
  premiumPrice: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  premiumPeriod: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  featuresList: {
    gap: 8,
    marginBottom: 16,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  featureText: {
    fontSize: 13,
    color: '#64748B',
  },
  paymentMethodSection: {
    marginTop: 8,
  },
  paymentMethodLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#0F172A',
    marginBottom: 8,
  },
  paymentMethodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
  },
  paymentMethodDetails: {
    flex: 1,
  },
  paymentMethodName: {
    fontSize: 13,
    fontWeight: '500',
    color: '#0F172A',
  },
  paymentMethodNumber: {
    fontSize: 11,
    color: '#64748B',
  },
  changeText: {
    fontSize: 12,
    color: '#2563EB',
  },
  modalFooter: {
    flexDirection: 'row',
    gap: 8,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#64748B',
    fontSize: 14,
    fontWeight: '500',
  },
  payButton: {
    flex: 1,
    paddingVertical: 10,
    backgroundColor: '#2563EB',
    borderRadius: 10,
    alignItems: 'center',
  },
  payButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },
  paymentMethodsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  paymentMethodOption: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    gap: 8,
    backgroundColor: '#FFFFFF',
  },
  selectedPaymentMethod: {
    borderColor: '#2563EB',
    backgroundColor: '#EFF6FF',
  },
  paymentMethodText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#64748B',
  },
  selectedPaymentMethodText: {
    color: '#2563EB',
  },
  paymentIcon: {
    width: 32,
    height: 32,
  },
  cardDetails: {
    gap: 16,
  },
  inputGroup: {
    gap: 6,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: '#0F172A',
  },
  input: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    color: '#0F172A',
    backgroundColor: '#FFFFFF',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  helperText: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 4,
  },
});
