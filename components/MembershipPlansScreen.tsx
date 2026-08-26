import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Modal, SafeAreaView, Alert, Platform, TextInput, KeyboardAvoidingView, ActivityIndicator } from 'react-native';
import { ChevronLeft, Crown, CheckCircle, Calendar, X, AlertCircle, Clock, CreditCard, Check, Lock, ChevronRight } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../theme';
import { useMembership } from '../context/MembershipContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../config/api';
import RescheduleModal from './RescheduleModal';

// Reusing PaymentModal from MembershipModals or defining here if needed. 
// For simplicity and self-containment in this refactor, I'll define a local PaymentModal 
// or import if the user prefers, but creating a unified screen is safer.

export default function MembershipPlansScreen({ navigation }: { navigation: any }) {
  // State
  const { currentMembership, setMembership, subscriptionDetails } = useMembership();
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPlanForUpgrade, setSelectedPlanForUpgrade] = useState<'gold' | 'platinum' | null>(null);
  const [plans, setPlans] = useState<any[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  // Card Details State
  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardHolderName, setCardHolderName] = useState('');
  // Recurring Appointments State (for Members)
  const [editingAppointmentIndex, setEditingAppointmentIndex] = useState<number>(0);
  const [showModifyModal, setShowModifyModal] = useState(false);

  // Mock Data
  const physiotherapists = [
    { id: '1', name: 'Dr. Sarah Johnson', specialty: 'Sports Rehabilitation' },
    { id: '2', name: 'Dr. Michael Chen', specialty: 'Orthopedic Therapy' },
    { id: '3', name: 'Dr. Emily Rodriguez', specialty: 'Neurological Rehab' },
  ];

  // Recurring Appointments Data
  const [recurringAppointments, setRecurringAppointments] = useState([
    { id: 1, physiotherapistId: '1', physiotherapist: 'Dr. Sarah Johnson', day: 'Monday', time: '14:30', specialty: 'Sports Rehabilitation' },
    { id: 2, physiotherapistId: '1', physiotherapist: 'Dr. Sarah Johnson', day: 'Tuesday', time: '10:00', specialty: 'Sports Rehabilitation' },
    { id: 3, physiotherapistId: '2', physiotherapist: 'Dr. Michael Chen', day: 'Thursday', time: '15:00', specialty: 'Orthopedic Therapy' },
    { id: 4, physiotherapistId: '3', physiotherapist: 'Dr. Emily Rodriguez', day: 'Friday', time: '11:00', specialty: 'Neurological Rehab' }
  ]);

  // Fetch Plans on Mount
  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (!token) return;

      const response = await fetch(`${API_URL}/plans`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const json = await response.json();
      if (json.success) {
        setPlans(json.data);
      }
    } catch (e) {
      console.log('Failed to fetch plans', e);
    }
  };

  // Filter appointments based on plan
  const activeAppointments = currentMembership === 'gold' ? recurringAppointments.slice(0, 2) : recurringAppointments;

  const handleSelectPlan = (plan: 'gold' | 'platinum') => {
    setSelectedPlanForUpgrade(plan);
    setShowPaymentModal(true);
  };

  const handleUpgrade = async () => {
    if (!selectedPlanForUpgrade) return;

    // Validation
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

    // Find plan ID (case-insensitive match)
    const plan = plans.find(p => p.name.toLowerCase() === selectedPlanForUpgrade.toLowerCase());

    // Fallback for development if plans aren't seeded in DB yet
    // In production, you'd want to strictly require the plan from DB
    const planId = plan?._id;

    if (!planId) {
      Alert.alert('Error', 'This plan is currently not available for purchase.');
      return;
    }

    try {
      setIsProcessing(true);
      const token = await AsyncStorage.getItem('authToken');
      if (!token) {
        Alert.alert('Error', 'You must be logged in to upgrade.');
        setIsProcessing(false);
        return;
      }

      // 1. Initiate Payment
      const response = await fetch(`${API_URL}/payments/initiate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          planId: planId,
          paymentMethod: 'card'
        })
      });

      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || 'Failed to initiate payment');
      }

      // 2. Confirm Payment (Simulate Success since we are not using Stripe frontend)
      // We use the payment ID from the initiation response to confirm it on the backend.
      if (data.data && data.data.payment) {
        const confirmResponse = await fetch(`${API_URL}/payments/simulate-success`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            paymentId: data.data.payment._id
          })
        });

        const confirmData = await confirmResponse.json();
        if (!confirmData.success) {
          throw new Error(confirmData.message || 'Failed to confirm payment');
        }
      }

      setTimeout(() => {
        Alert.alert('Success', `Welcome to ${selectedPlanForUpgrade === 'gold' ? 'Gold' : 'Platinum'} Membership!`, [
          {
            text: 'OK', onPress: () => {
              setMembership(selectedPlanForUpgrade);
              setShowPaymentModal(false);
              // Reset fields
              setCardNumber('');
              setExpiryDate('');
              setCvv('');
              setCardHolderName('');
            }
          }
        ]);
        setIsProcessing(false);
      }, 500); // Reduced timeout since we have a real await now

    } catch (error: any) {
      Alert.alert('Payment Failed', error.message || 'An unknown error occurred');
      setIsProcessing(false);
    }
  };

  const handleModifySchedule = (index: number, appointment: any) => {
    setEditingAppointmentIndex(index);
    setShowModifyModal(true);
  };

  const handleRescheduleConfirm = (appointmentId: string, newDate: string, newTime: string, newTherapist: string, newSpecialty: string) => {
    // Convert newDate (YYYY-MM-DD) to Day Name (e.g. Monday)
    const date = new Date(newDate);
    const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });

    const updatedAppointments = [...recurringAppointments];
    if (editingAppointmentIndex >= 0 && editingAppointmentIndex < updatedAppointments.length) {
      updatedAppointments[editingAppointmentIndex] = {
        ...updatedAppointments[editingAppointmentIndex],
        physiotherapist: newTherapist,
        specialty: newSpecialty,
        day: dayName,
        time: newTime
      };
      setRecurringAppointments(updatedAppointments);
    }
    setShowModifyModal(false);
  };

  const handleUnsubscribe = () => {
    Alert.alert(
      'Unsubscribe',
      'Are you sure you want to unsubscribe? No refund will be issued for the remaining period.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Unsubscribe',
          style: 'destructive',
          onPress: async () => {
            try {
              const token = await AsyncStorage.getItem('authToken');
              if (!token) {
                Alert.alert('Error', 'You must be logged in.');
                return;
              }
              const response = await fetch(`${API_URL}/payments/unsubscribe`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${token}`,
                },
              });
              const data = await response.json();
              if (!data.success) {
                throw new Error(data.message || 'Failed to unsubscribe');
              }
              // Only reset local state after DB is updated
              setMembership('none');
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Could not unsubscribe. Please try again.');
            }
          }
        }
      ]
    );
  };

  // --- Render Functions ---

  const renderPlanCard = (type: 'basic' | 'gold' | 'platinum') => {
    if (type === 'basic') {
      return (
        <View style={styles.planCard}>
          <View style={styles.planHeader}>
            <Text style={styles.planTitle}>Basic</Text>
            <Text style={styles.planPrice}>Free</Text>
          </View>
          <View style={styles.featureList}>
            <FeatureItem text="Basic posture analysis" />
            <FeatureItem text="Limited report history" />
          </View>
          <TouchableOpacity
            style={[styles.actionButton, styles.outlineButton]}
            disabled={true}
          >
            <Text style={[styles.actionButtonText, { color: theme.colors.text.primary }]}>Current Plan</Text>
          </TouchableOpacity>
        </View>
      );
    }

    const isGold = type === 'gold';
    const colors = isGold ? ['#FCD34D', '#F59E0B'] : ['#FFD700', '#FFA500'];
    const price = isGold ? 'PKR 47,600' : 'PKR 95,200';
    const title = isGold ? 'Gold' : 'Platinum';

    return (
      <LinearGradient colors={colors as any} style={styles.planCard}>
        <View style={styles.planHeader}>
          <View style={styles.titleRow}>
            <Crown size={24} color="#FFF" />
            <Text style={[styles.planTitle, { color: '#FFF' }]}>{title}</Text>
          </View>
          <Text style={[styles.planPrice, { color: '#FFF' }]}>{price}<Text style={{ fontSize: 14, fontWeight: 'normal' }}>/mo</Text></Text>
        </View>
        <View style={styles.featureList}>
          <FeatureItem text={isGold ? "10% discount" : "20% discount"} color="#FFF" />
          <FeatureItem text={isGold ? "2 Recurring appointments/mo" : "4 Recurring appointments/mo"} color="#FFF" />
          <FeatureItem text={isGold ? "Priority booking" : "Dedicated Physiotherapist"} color="#FFF" />
        </View>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: '#FFF' }]}
          onPress={() => handleSelectPlan(type)}
        >
          <Text style={[styles.actionButtonText, { color: isGold ? '#F59E0B' : '#FFA500' }]}>Upgrade</Text>
        </TouchableOpacity>
      </LinearGradient>
    );
  };

  // If Member: Show Dashboard View
  if (currentMembership !== 'none') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <ChevronLeft size={24} color="#0F172A" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>My Membership</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Active Plan Card */}
          <LinearGradient
            colors={currentMembership === 'platinum' ? ['#FFD700', '#FFA500'] : ['#FCD34D', '#F59E0B']}
            style={styles.activeCard}
          >
            <View style={styles.cardHeader}>
              <View>
                <View style={styles.cardTitleRow}>
                  <Crown size={24} color="#FFFFFF" />
                  <Text style={styles.cardTitle}>{currentMembership === 'platinum' ? 'Platinum Member' : 'Gold Member'}</Text>
                </View>
                <Text style={styles.cardSubtitle}>Active • {currentMembership === 'platinum' ? '20%' : '10%'} discount</Text>
              </View>
              <View style={styles.statusBadge}>
                <Text style={styles.statusText}>Active</Text>
              </View>
            </View>

            <View style={styles.cardFooter}>
              <Text style={styles.footerLabel}>Next billing: {subscriptionDetails?.endDate ? new Date(subscriptionDetails.endDate).toLocaleDateString() : 'N/A'}</Text>
            </View>
          </LinearGradient>

          {/* Recurring Appointments Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <Calendar size={20} color={theme.colors.primary} />
                <Text style={styles.sectionTitle}>Recurring Appointments</Text>
              </View>
              <View style={styles.countBadge}>
                <Text style={styles.countText}>{activeAppointments.length} per month</Text>
              </View>
            </View>

            {activeAppointments.map((appointment, index) => (
              <LinearGradient
                key={appointment.id}
                colors={['rgba(37, 99, 235, 0.05)', 'rgba(37, 99, 235, 0.02)']}
                style={styles.appointmentCard}
              >
                <View style={styles.appointmentHeader}>
                  <View style={styles.appointmentInfo}>
                    <View style={styles.indexBadge}>
                      <Text style={styles.indexText}>{index + 1}</Text>
                    </View>
                    <View>
                      <Text style={styles.appointmentPhysio}>{appointment.physiotherapist}</Text>
                      <Text style={styles.appointmentSpecialty}>{appointment.specialty}</Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    onPress={() => handleModifySchedule(index, appointment)}
                    style={styles.editButton}
                  >
                    <Text style={styles.editButtonText}>Modify</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.divider} />

                <View style={styles.appointmentDetails}>
                  <View style={styles.detailItem}>
                    <Calendar size={14} color="#64748B" />
                    <Text style={styles.detailText}>{appointment.day}</Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Clock size={14} color="#64748B" />
                    <Text style={styles.detailText}>{appointment.time}</Text>
                  </View>
                </View>
              </LinearGradient>
            ))}
          </View>

          {/* Change Plan Button */}
          <TouchableOpacity
            style={styles.changePlanButton}
            onPress={handleUnsubscribe}
          >
            <Text style={[styles.changePlanText, { color: '#EF4444' }]}>Unsubscribe</Text>
          </TouchableOpacity>

        </ScrollView>

        {/* Modify Modal */}
        <RescheduleModal
          visible={showModifyModal}
          onClose={() => setShowModifyModal(false)}
          appointment={recurringAppointments[editingAppointmentIndex] ? {
            id: recurringAppointments[editingAppointmentIndex].id.toString(),
            day: recurringAppointments[editingAppointmentIndex].day,
            time: recurringAppointments[editingAppointmentIndex].time,
            therapist: recurringAppointments[editingAppointmentIndex].physiotherapist
          } : null}
          onRescheduleConfirm={handleRescheduleConfirm}
        />
      </SafeAreaView>
    );
  }

  // If Non-Member: Show Plans
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ChevronLeft size={24} color="#0F172A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Membership Plans</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {renderPlanCard('basic')}
        {renderPlanCard('gold')}
        {renderPlanCard('platinum')}
      </ScrollView>

      {/* Payment Modal */}
      <Modal visible={showPaymentModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
            style={{ width: '100%' }}
          >
            <View style={styles.bottomSheet}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Confirm Upgrade</Text>
                <TouchableOpacity onPress={() => setShowPaymentModal(false)}>
                  <X size={24} color={theme.colors.text.primary} />
                </TouchableOpacity>
              </View>
              <ScrollView 
                style={{ maxHeight: 500 }} 
                contentContainerStyle={{ padding: 20 }}
                keyboardShouldPersistTaps="handled"
              >
                <Text style={styles.modalSectionTitle}>Selected: {selectedPlanForUpgrade === 'gold' ? 'Gold' : 'Platinum'} Plan</Text>
                <Text style={{ marginBottom: 20, color: '#64748B' }}>Amount: {selectedPlanForUpgrade === 'gold' ? 'PKR 47,600' : 'PKR 95,200'}</Text>

                <View>
                  <Text style={styles.inputLabel}>Card Holder Name</Text>
                  <TextInput
                    placeholder="John Doe"
                    placeholderTextColor="#94A3B8"
                    style={styles.input}
                    value={cardHolderName}
                    onChangeText={setCardHolderName}
                  />
                  <Text style={styles.inputLabel}>Card Number</Text>
                  <TextInput
                    placeholder="0000 0000 0000 0000"
                    placeholderTextColor="#94A3B8"
                    style={styles.input}
                    value={cardNumber}
                    onChangeText={setCardNumber}
                    keyboardType="numeric"
                    maxLength={16}
                  />
                  <View style={{ flexDirection: 'row', gap: 12 }}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.inputLabel}>Expiry Date</Text>
                      <TextInput
                        placeholder="MM/YY"
                        placeholderTextColor="#94A3B8"
                        style={styles.input}
                        value={expiryDate}
                        onChangeText={setExpiryDate}
                        maxLength={5}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.inputLabel}>CVV</Text>
                      <TextInput
                        placeholder="123"
                        placeholderTextColor="#94A3B8"
                        style={styles.input}
                        value={cvv}
                        onChangeText={setCvv}
                        keyboardType="numeric"
                        maxLength={4}
                        secureTextEntry
                      />
                    </View>
                  </View>
                </View>

                <TouchableOpacity
                  style={[styles.payButton, isProcessing && { opacity: 0.7 }]}
                  onPress={handleUpgrade}
                  disabled={isProcessing}
                >
                  {isProcessing ? (
                    <ActivityIndicator color="#FFF" />
                  ) : (
                    <Text style={styles.payButtonText}>Pay & Subscribe</Text>
                  )}
                </TouchableOpacity>
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const FeatureItem = ({ text, color = theme.colors.text.secondary }: { text: string, color?: string }) => (
  <View style={styles.featureItem}>
    <Check size={16} color={color} />
    <Text style={[styles.featureText, { color }]}>{text}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 15, backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#E2E8F0' },
  backButton: { padding: 8 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#0F172A' },
  scrollContent: { padding: 20 },

  // Plan Cards
  planCard: { borderRadius: 16, padding: 20, marginBottom: 20, backgroundColor: '#FFF', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  planHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  planTitle: { fontSize: 20, fontWeight: 'bold', color: '#0F172A' },
  planPrice: { fontSize: 18, fontWeight: 'bold', color: '#0F172A' },
  featureList: { gap: 12, marginBottom: 20 },
  featureItem: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  featureText: { fontSize: 14 },
  actionButton: { padding: 14, borderRadius: 10, alignItems: 'center' },
  outlineButton: { borderWidth: 1, borderColor: '#E2E8F0' },
  actionButtonText: { fontWeight: '600', fontSize: 16 },

  // Active Member View
  activeCard: { borderRadius: 16, padding: 24, marginBottom: 24 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  cardTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  cardTitle: { fontSize: 20, fontWeight: 'bold', color: '#FFF' },
  cardSubtitle: { color: 'rgba(255,255,255,0.9)', fontSize: 14 },
  statusBadge: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  statusText: { color: '#FFF', fontSize: 12, fontWeight: '600' },
  cardFooter: { borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.2)', paddingTop: 16 },
  footerLabel: { color: 'rgba(255,255,255,0.9)', fontSize: 14 },

  // Recurring Appointments
  section: { marginBottom: 24 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#0F172A' },
  countBadge: { backgroundColor: '#DBEAFE', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  countText: { color: '#2563EB', fontSize: 12, fontWeight: '600' },

  appointmentCard: { backgroundColor: '#FFF', borderRadius: 12, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#E2E8F0' },
  appointmentHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  appointmentInfo: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  indexBadge: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },
  indexText: { color: '#2563EB', fontSize: 12, fontWeight: '700' },
  appointmentPhysio: { fontSize: 16, fontWeight: '600', color: '#0F172A' },
  appointmentSpecialty: { fontSize: 12, color: '#64748B' },
  editButton: { paddingHorizontal: 12, paddingVertical: 6, backgroundColor: '#F1F5F9', borderRadius: 6 },
  editButtonText: { fontSize: 12, color: '#475569', fontWeight: '500' },
  divider: { height: 1, backgroundColor: '#E2E8F0', marginBottom: 12 },
  appointmentDetails: { flexDirection: 'row', gap: 20 },
  detailItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  detailText: { color: '#64748B', fontSize: 14 },

  changePlanButton: {
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EF4444',
    marginTop: 20,
    backgroundColor: '#FEF2F2',
  },
  changePlanText: {
    color: '#EF4444',
    fontSize: 16,
    fontWeight: '600',
    textDecorationLine: 'none'
  },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  bottomSheet: { backgroundColor: '#FFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingBottom: 40 },
  modalContent: { backgroundColor: '#FFF', margin: 20, borderRadius: 16 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#0F172A' },
  modalSectionTitle: { fontSize: 16, fontWeight: '600', color: '#0F172A', marginBottom: 12 },
  payButton: { backgroundColor: '#2563EB', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 10 },
  payButtonText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  inputLabel: { fontSize: 14, fontWeight: '500', color: '#475569', marginBottom: 6 },
  input: { backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 8, padding: 12, fontSize: 16, marginBottom: 16 },
});
