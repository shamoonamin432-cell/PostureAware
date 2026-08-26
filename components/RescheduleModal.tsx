import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Modal, Alert } from 'react-native';
import { X, Calendar as CalendarIcon, Clock, User, CheckCircle, ChevronDown } from 'lucide-react-native';
import { Calendar } from 'react-native-calendars';
import { theme } from '../theme';

interface RescheduleModalProps {
  visible: boolean;
  onClose: () => void;
  appointment: {
    id: string;
    day: string;
    time: string;
    therapist: string;
  } | null;
  onRescheduleConfirm: (appointmentId: string, newDate: string, newTime: string, newTherapist: string, newSpecialty: string, newTherapistId?: string) => void;
  availablePhysios?: { name: string; specialty: string; avatar: string; id?: string }[];
  subscriptionEndDate?: string | null;
}

const defaultPhysios = [
  { name: 'Dr. Sarah Johnson', specialty: 'Posture Specialist', avatar: 'SJ', id: '1' },
  { name: 'Dr. Michael Chen', specialty: 'Sports Physio', avatar: 'MC', id: '2' },
  { name: 'Dr. Emily Davis', specialty: 'Rehabilitation', avatar: 'ED', id: '3' },
];

export default function RescheduleModal({ visible, onClose, appointment, onRescheduleConfirm, availablePhysios = defaultPhysios, subscriptionEndDate }: RescheduleModalProps) {
  const effectivePhysios = (availablePhysios && availablePhysios.length > 0) ? availablePhysios : defaultPhysios;
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [selectedPhysio, setSelectedPhysio] = useState(effectivePhysios[0]);
  const [showPhysioList, setShowPhysioList] = useState(false);
  const [step, setStep] = useState<'selection' | 'success'>('selection');

  // Calculate min and max dates
  const today = new Date();
  const minDate = today.toISOString().split('T')[0];
  
  // Default limit: 1 month from now
  const oneMonthLater = new Date();
  oneMonthLater.setMonth(oneMonthLater.getMonth() + 1);
  
  let maxDateLimit = oneMonthLater;

  // If subscription ends sooner than 1 month, limit by subscription
  if (subscriptionEndDate) {
    const subEnd = new Date(subscriptionEndDate);
    if (subEnd < oneMonthLater) {
      maxDateLimit = subEnd;
    }
  }

  const maxDate = maxDateLimit.toISOString().split('T')[0];

  // Initialize state when appointment changes
  React.useEffect(() => {
    if (appointment) {
      // Try to match current therapist or default to first
      const currentPhysio = effectivePhysios.find(p => appointment.therapist.includes(p.name)) || effectivePhysios[0];
      setSelectedPhysio(currentPhysio);
      // We don't pre-fill date/time as the user wants to *change* them, but we could.
      // Let's default to "today" for calendar as standard.
    }
  }, [appointment, availablePhysios]);

  const timeSlots = ['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '02:30 PM', '03:00 PM', '04:00 PM', '05:00 PM'];

  const handleConfirm = () => {
    if (!selectedTime) {
      Alert.alert('Select Time', 'Please select a time slot.');
      return;
    }
    if (!appointment) return;

    // Proceed to success
    setStep('success');
    
    // Trigger callback after a delay or immediately? 
    // Let's wait for user to close the success screen or do it now.
    // Actually, usually we show success then close.
    setTimeout(() => {
      onRescheduleConfirm(appointment.id, selectedDate, selectedTime, selectedPhysio.name, selectedPhysio.specialty, selectedPhysio.id);
      setStep('selection'); // Reset for next time
    }, 2000);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>
              {step === 'selection' ? 'Reschedule Appointment' : 'Reschedule Confirmed!'}
            </Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <X size={20} color="#64748B" />
            </TouchableOpacity>
          </View>

          {step === 'selection' ? (
            <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
              {/* Current Appointment Info */}
              <View style={styles.infoCard}>
                <Text style={styles.infoLabel}>Current Appointment:</Text>
                <Text style={styles.infoValue}>
                  {appointment?.day} at {appointment?.time}
                </Text>
                <Text style={styles.infoSubValue}>with {appointment?.therapist}</Text>
              </View>

              {/* Physiotherapist Selection */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Select Physiotherapist</Text>
                <TouchableOpacity 
                  style={styles.physioSelector} 
                  onPress={() => setShowPhysioList(!showPhysioList)}
                >
                  <View style={styles.physioRow}>
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>{selectedPhysio?.avatar}</Text>
                    </View>
                    <View>
                      <Text style={styles.physioName}>{selectedPhysio?.name}</Text>
                      <Text style={styles.physioSpecialty}>{selectedPhysio?.specialty}</Text>
                    </View>
                  </View>
                  <ChevronDown size={20} color={theme.colors.text.secondary} />
                </TouchableOpacity>
                
                {showPhysioList && (
                  <View style={styles.physioList}>
                    {effectivePhysios.map((physio, index) => (
                      <TouchableOpacity 
                        key={index} 
                        style={styles.physioOption}
                        onPress={() => {
                          setSelectedPhysio(physio);
                          setShowPhysioList(false);
                        }}
                      >
                         <View style={styles.physioRow}>
                            <View style={[styles.avatar, { width: 32, height: 32 }]}>
                              <Text style={[styles.avatarText, { fontSize: 12 }]}>{physio.avatar}</Text>
                            </View>
                            <Text style={styles.physioNameOption}>{physio.name}</Text>
                         </View>
                         {selectedPhysio?.name === physio.name && <CheckCircle size={16} color={theme.colors.primary} />}
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>

              {/* Date Selection */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Select New Date</Text>
                <Calendar
                  current={selectedDate}
                  minDate={minDate}
                  maxDate={maxDate}
                  onDayPress={(day: any) => setSelectedDate(day.dateString)}
                  markedDates={{
                    [selectedDate]: { selected: true, selectedColor: theme.colors.primary }
                  }}
                  theme={{
                    todayTextColor: theme.colors.primary,
                    arrowColor: theme.colors.primary,
                    textDayFontWeight: '500',
                    textMonthFontWeight: 'bold',
                    textDayHeaderFontWeight: '500',
                  }}
                  style={styles.calendar}
                />
              </View>

              {/* Time Slots */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Available Slots</Text>
                <View style={styles.slotsGrid}>
                  {timeSlots.map((slot, index) => (
                    <TouchableOpacity
                      key={index}
                      style={[
                        styles.slotButton,
                        selectedTime === slot && styles.selectedSlot
                      ]}
                      onPress={() => setSelectedTime(slot)}
                    >
                      <Text style={[
                        styles.slotText,
                        selectedTime === slot && styles.selectedSlotText
                      ]}>{slot}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <TouchableOpacity style={styles.confirmButton} onPress={handleConfirm}>
                <Text style={styles.confirmButtonText}>Confirm Reschedule</Text>
              </TouchableOpacity>
            </ScrollView>
          ) : (
            <View style={styles.successContainer}>
              <View style={styles.successIconContainer}>
                <CheckCircle size={64} color={theme.colors.success} />
              </View>
              <Text style={styles.successTitle}>Reschedule Successful!</Text>
              <Text style={styles.successMessage}>
                Your appointment has been moved to{'\n'}
                <Text style={styles.highlightText}>{formatDate(selectedDate)} at {selectedTime}</Text>{'\n'}
                with {selectedPhysio?.name}
              </Text>
              <TouchableOpacity style={styles.closeSuccessButton} onPress={onClose}>
                <Text style={styles.closeSuccessButtonText}>Done</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: '90%',
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.divider,
  },
  headerTitle: {
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.text.primary,
  },
  closeButton: {
    padding: 4,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: theme.spacing.lg,
    paddingBottom: 40,
    gap: theme.spacing.lg,
  },
  infoCard: {
    backgroundColor: theme.colors.background,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.sm,
  },
  infoLabel: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.secondary,
    marginBottom: 4,
  },
  infoValue: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.text.primary,
  },
  infoSubValue: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.tertiary,
  },
  section: {
    gap: theme.spacing.sm,
  },
  sectionTitle: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.xs,
  },
  physioSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    backgroundColor: '#FFFFFF',
  },
  physioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  physioName: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.text.primary,
  },
  physioSpecialty: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.text.secondary,
  },
  physioList: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    marginTop: theme.spacing.xs,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
  physioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.divider,
  },
  physioNameOption: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.primary,
  },
  calendar: {
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  slotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  slotButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: theme.borderRadius.circle,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: '#FFFFFF',
    marginBottom: 8,
    width: '30%',
    alignItems: 'center',
  },
  selectedSlot: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  slotText: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.text.primary,
    fontWeight: '500',
  },
  selectedSlotText: {
    color: '#FFFFFF',
  },
  confirmButton: {
    backgroundColor: theme.colors.primary,
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    alignItems: 'center',
    marginTop: theme.spacing.md,
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: theme.typography.fontSizes.md,
    fontWeight: theme.typography.fontWeights.semibold,
  },
  successContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.xl,
  },
  successIconContainer: {
    marginBottom: theme.spacing.lg,
  },
  successTitle: {
    fontSize: theme.typography.fontSizes.xl,
    fontWeight: theme.typography.fontWeights.bold,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.md,
  },
  successMessage: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: theme.spacing.xl,
  },
  highlightText: {
    color: theme.colors.primary,
    fontWeight: 'bold',
  },
  closeSuccessButton: {
    backgroundColor: theme.colors.primary,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.xxl,
    borderRadius: theme.borderRadius.circle,
  },
  closeSuccessButtonText: {
    color: '#FFFFFF',
    fontSize: theme.typography.fontSizes.md,
    fontWeight: theme.typography.fontWeights.medium,
  },
});
