import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Alert, Modal, SafeAreaView } from 'react-native';
import { ChevronLeft, Crown, CheckCircle, Calendar, X, AlertCircle, Clock, Activity } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useMembership } from '../context/MembershipContext';

interface SubscriptionScreenProps {
  onBack: () => void;
  onUpgrade?: () => void;
  initialMembershipType?: 'none' | 'gold' | 'platinum';
}

export default function SubscriptionScreen({ onBack, onUpgrade, initialMembershipType }: SubscriptionScreenProps) {
  const { currentMembership: membershipType, subscriptionDetails } = useMembership();
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showModifyModal, setShowModifyModal] = useState(false);
  const [editingAppointmentIndex, setEditingAppointmentIndex] = useState<number>(0);
  const [selectedPhysio, setSelectedPhysio] = useState('1');
  const [selectedDay, setSelectedDay] = useState('Monday');
  const [selectedTime, setSelectedTime] = useState('14:30');

  // Mock physiotherapists data
  const physiotherapists = [
    { id: '1', name: 'Dr. Sarah Johnson', specialty: 'Sports Rehabilitation', avatar: '👩‍⚕️' },
    { id: '2', name: 'Dr. Michael Chen', specialty: 'Orthopedic Therapy', avatar: '👨‍⚕️' },
    { id: '3', name: 'Dr. Emily Rodriguez', specialty: 'Neurological Rehab', avatar: '👩‍⚕️' },
  ];

  const weekDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const timeSlots = ['09:00', '10:00', '11:00', '14:00', '14:30', '15:00', '16:00', '17:00'];

  // Mock platinum subscription data with 4 recurring appointments
  const [recurringAppointments, setRecurringAppointments] = useState([
    {
      id: 1,
      physiotherapistId: '1',
      physiotherapist: 'Dr. Sarah Johnson',
      day: 'Monday',
      time: '14:30',
      specialty: 'Sports Rehabilitation'
    },
    {
      id: 2,
      physiotherapistId: '1',
      physiotherapist: 'Dr. Sarah Johnson',
      day: 'Tuesday',
      time: '10:00',
      specialty: 'Sports Rehabilitation'
    },
    {
      id: 3,
      physiotherapistId: '2',
      physiotherapist: 'Dr. Michael Chen',
      day: 'Thursday',
      time: '15:00',
      specialty: 'Orthopedic Therapy'
    },
    {
      id: 4,
      physiotherapistId: '3',
      physiotherapist: 'Dr. Emily Rodriguez',
      day: 'Friday',
      time: '11:00',
      specialty: 'Neurological Rehab'
    }
  ]);

  const isGold = membershipType === 'gold';
  const isPlatinum = membershipType === 'platinum';

  const currentSubscription = {
    active: membershipType !== 'none',
    startDate: subscriptionDetails?.startDate ? new Date(subscriptionDetails.startDate).toLocaleDateString() : 'N/A',
    nextBillingDate: subscriptionDetails?.endDate ? new Date(subscriptionDetails.endDate).toLocaleDateString() : 'N/A',
    expiryDate: subscriptionDetails?.endDate ? new Date(subscriptionDetails.endDate).toLocaleDateString() : 'N/A',
    daysUntilExpiry: subscriptionDetails?.endDate ? Math.max(0, Math.ceil((new Date(subscriptionDetails.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))) : 0,
    monthlyFee: subscriptionDetails?.plan?.price || (isPlatinum ? 95200 : isGold ? 47600 : 0),
    discount: isPlatinum ? 20 : isGold ? 10 : 0,
    appointmentsPerMonth: isPlatinum ? 4 : isGold ? 2 : 0
  };

  const handleCancelSubscription = () => {
    setShowCancelModal(false);
    // Handle cancellation logic (this would typically call API)
    Alert.alert('Subscription Cancelled', `You will have access until ${currentSubscription.expiryDate}`);
  };

  const handleModifySchedule = () => {
    setEditingAppointmentIndex(0);
    setSelectedPhysio(recurringAppointments[0].physiotherapistId);
    setSelectedDay(recurringAppointments[0].day);
    setSelectedTime(recurringAppointments[0].time);
    setShowModifyModal(true);
  };

  const handleSaveSchedule = () => {
    const selectedPhysioData = physiotherapists.find(p => p.id === selectedPhysio);
    if (selectedPhysioData) {
      const updatedAppointments = [...recurringAppointments];
      updatedAppointments[editingAppointmentIndex] = {
        ...updatedAppointments[editingAppointmentIndex],
        physiotherapistId: selectedPhysio,
        physiotherapist: selectedPhysioData.name,
        specialty: selectedPhysioData.specialty,
        day: selectedDay,
        time: selectedTime
      };
      setRecurringAppointments(updatedAppointments);
    }
    setShowModifyModal(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <ChevronLeft size={24} color="#0F172A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Membership & Subscription</Text>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
        {/* Current Membership Card */}
        {membershipType === 'none' ? (
          <View style={[styles.membershipCard, { backgroundColor: '#F1F5F9', borderWidth: 1, borderColor: '#E2E8F0' }]}>
            <View style={styles.cardHeader}>
              <View>
                <View style={styles.cardTitleRow}>
                  <Crown size={24} color="#64748B" />
                  <Text style={[styles.cardTitle, { color: '#0F172A' }]}>Basic Membership</Text>
                </View>
                <Text style={[styles.cardSubtitle, { color: '#64748B' }]}>Upgrade to access premium benefits</Text>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: '#E2E8F0' }]}>
                <Text style={[styles.statusText, { color: '#64748B' }]}>Active</Text>
              </View>
            </View>

            <View style={styles.benefitsList}>
              <View style={styles.benefitItem}>
                <CheckCircle size={16} color="#64748B" />
                <Text style={[styles.benefitText, { color: '#64748B' }]}>Basic posture analysis</Text>
              </View>
              <View style={styles.benefitItem}>
                <CheckCircle size={16} color="#64748B" />
                <Text style={[styles.benefitText, { color: '#64748B' }]}>Limited report history</Text>
              </View>
            </View>

            <View style={styles.cardFooter}>
              <TouchableOpacity
                style={{ backgroundColor: '#2563EB', padding: 12, borderRadius: 8, alignItems: 'center', width: '100%' }}
                onPress={() => Alert.alert('Upgrade', 'Please select a plan from Settings.')}
              >
                <Text style={{ color: '#FFFFFF', fontWeight: '600' }}>Upgrade Plan</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <LinearGradient
            colors={membershipType === 'platinum' ? ['#FFD700', '#FFA500'] : ['#FCD34D', '#F59E0B']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.membershipCard}
          >
            <View style={styles.cardHeader}>
              <View>
                <View style={styles.cardTitleRow}>
                  <Crown size={24} color="#FFFFFF" />
                  <Text style={styles.cardTitle}>{membershipType === 'platinum' ? 'Platinum Member' : 'Gold Member'}</Text>
                </View>
                <Text style={styles.cardSubtitle}>Premium health benefits</Text>
              </View>
              <View style={styles.statusBadge}>
                <Text style={styles.statusText}>Active</Text>
              </View>
            </View>

            <View style={styles.benefitsList}>
              <View style={styles.benefitItem}>
                <CheckCircle size={16} color="#FFFFFF" />
                <Text style={styles.benefitText}>{currentSubscription.discount}% discount on all appointments</Text>
              </View>
              <View style={styles.benefitItem}>
                <CheckCircle size={16} color="#FFFFFF" />
                <Text style={styles.benefitText}>{currentSubscription.appointmentsPerMonth} Recurring monthly appointments</Text>
              </View>
              <View style={styles.benefitItem}>
                <CheckCircle size={16} color="#FFFFFF" />
                <Text style={styles.benefitText}>Priority booking & support</Text>
              </View>
              <View style={styles.benefitItem}>
                <CheckCircle size={16} color="#FFFFFF" />
                <Text style={styles.benefitText}>Dedicated physiotherapist</Text>
              </View>
            </View>

            <View style={styles.cardFooter}>
              <View>
                <Text style={styles.footerLabel}>Member since</Text>
                <Text style={styles.footerValue}>{currentSubscription.startDate}</Text>
              </View>
              <View style={styles.footerRight}>
                <Text style={styles.footerLabel}>Monthly Fee</Text>
                <Text style={styles.footerValue}>PKR {currentSubscription.monthlyFee.toLocaleString()}</Text>
              </View>
            </View>
          </LinearGradient>
        )}

        {/* Recurring Appointment Details */}
        {membershipType !== 'none' && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <Calendar size={18} color="#2563EB" />
                <Text style={styles.sectionTitle}>Recurring Appointments</Text>
              </View>
              <View style={styles.countBadge}>
                <Text style={styles.countText}>{recurringAppointments.length} per month</Text>
              </View>
            </View>

            <View style={styles.appointmentsList}>
              {recurringAppointments.map((appointment, index) => (
                <LinearGradient
                  key={appointment.id}
                  colors={['rgba(37, 99, 235, 0.1)', 'rgba(37, 99, 235, 0.05)']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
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
                      onPress={() => {
                        setEditingAppointmentIndex(index);
                        setSelectedPhysio(appointment.physiotherapistId);
                        setSelectedDay(appointment.day);
                        setSelectedTime(appointment.time);
                        setShowModifyModal(true);
                      }}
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
          </View>
        )}
      </ScrollView>

      {/* Modify Modal */}
      <Modal
        visible={showModifyModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowModifyModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Modify Appointment</Text>
              <TouchableOpacity onPress={() => setShowModifyModal(false)}>
                <X size={24} color="#0F172A" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              {/* Select Physiotherapist */}
              <View style={styles.modalSection}>
                <Text style={styles.modalLabel}>Select Physiotherapist</Text>
                {physiotherapists.map((physio) => (
                  <TouchableOpacity
                    key={physio.id}
                    onPress={() => setSelectedPhysio(physio.id)}
                    style={[
                      styles.physioOption,
                      selectedPhysio === physio.id && styles.physioOptionSelected
                    ]}
                  >
                    <Text style={styles.physioAvatar}>{physio.avatar}</Text>
                    <View>
                      <Text style={styles.physioName}>{physio.name}</Text>
                      <Text style={styles.physioSpecialty}>{physio.specialty}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Select Day */}
              <View style={styles.modalSection}>
                <Text style={styles.modalLabel}>Select Day</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {weekDays.map((day) => (
                    <TouchableOpacity
                      key={day}
                      onPress={() => setSelectedDay(day)}
                      style={[
                        styles.chip,
                        selectedDay === day && styles.chipSelected
                      ]}
                    >
                      <Text style={[
                        styles.chipText,
                        selectedDay === day && styles.chipTextSelected
                      ]}>{day}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              {/* Select Time */}
              <View style={styles.modalSection}>
                <Text style={styles.modalLabel}>Select Time</Text>
                <View style={styles.timeGrid}>
                  {timeSlots.map((time) => (
                    <TouchableOpacity
                      key={time}
                      onPress={() => setSelectedTime(time)}
                      style={[
                        styles.timeChip,
                        selectedTime === time && styles.timeChipSelected
                      ]}
                    >
                      <Text style={[
                        styles.timeChipText,
                        selectedTime === time && styles.timeChipTextSelected
                      ]}>{time}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                onPress={() => setShowModifyModal(false)}
                style={styles.cancelButton}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSaveSchedule}
                style={styles.saveButton}
              >
                <Text style={styles.saveButtonText}>Save Changes</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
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
  },
  backButton: {
    padding: 8,
    marginRight: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0F172A',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  membershipCard: {
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  cardSubtitle: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  statusBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  benefitsList: {
    gap: 8,
    marginBottom: 16,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  benefitText: {
    color: '#FFFFFF',
    fontSize: 13,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.3)',
    paddingTop: 16,
  },
  footerLabel: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 12,
    marginBottom: 2,
  },
  footerValue: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  footerRight: {
    alignItems: 'flex-end',
  },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
  },
  countBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  countText: {
    fontSize: 12,
    color: '#64748B',
  },
  appointmentsList: {
    gap: 12,
  },
  appointmentCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(37, 99, 235, 0.2)',
  },
  appointmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  appointmentInfo: {
    flexDirection: 'row',
    gap: 12,
  },
  indexBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  indexText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  appointmentPhysio: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  appointmentSpecialty: {
    fontSize: 12,
    color: '#64748B',
  },
  editButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  editButtonText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(37, 99, 235, 0.1)',
    marginVertical: 12,
  },
  appointmentDetails: {
    flexDirection: 'row',
    gap: 16,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  detailText: {
    fontSize: 13,
    color: '#64748B',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0F172A',
  },
  modalBody: {
    flex: 1,
    padding: 16,
  },
  modalSection: {
    marginBottom: 24,
  },
  modalLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 12,
  },
  physioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 8,
  },
  physioOptionSelected: {
    borderColor: '#2563EB',
    backgroundColor: '#EFF6FF',
  },
  physioAvatar: {
    fontSize: 24,
  },
  physioName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#0F172A',
  },
  physioSpecialty: {
    fontSize: 12,
    color: '#64748B',
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    marginRight: 8,
  },
  chipSelected: {
    backgroundColor: '#2563EB',
  },
  chipText: {
    fontSize: 14,
    color: '#64748B',
  },
  chipTextSelected: {
    color: '#FFFFFF',
    fontWeight: '500',
  },
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  timeChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    width: '30%',
    alignItems: 'center',
  },
  timeChipSelected: {
    backgroundColor: '#2563EB',
  },
  timeChipText: {
    fontSize: 14,
    color: '#64748B',
  },
  timeChipTextSelected: {
    color: '#FFFFFF',
    fontWeight: '500',
  },
  modalFooter: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#64748B',
    fontWeight: '600',
  },
  saveButton: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    backgroundColor: '#2563EB',
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
