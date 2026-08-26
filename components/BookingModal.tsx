import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Alert, Modal, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { X, Calendar as CalendarIcon, Clock, CreditCard, CheckCircle, Upload, FileText, CheckSquare, Square, Video } from 'lucide-react-native';
import { Calendar } from 'react-native-calendars';
import * as DocumentPicker from 'expo-document-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../config/api';

interface BookingModalProps {
  specialist: {
    id?: string;
    name: string;
    specialty: string;
    avatar: string;
  };
  onClose: () => void;
  onBookingSuccess?: () => void;
  visible: boolean;
}

export default function BookingModal({ specialist, onClose, onBookingSuccess, visible }: BookingModalProps) {
  const [step, setStep] = useState<'datetime' | 'shareData' | 'payment' | 'success'>('datetime');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedTime, setSelectedTime] = useState('14:30');
  const [paymentMethod, setPaymentMethod] = useState<'card'>('card');
  const [schedule, setSchedule] = useState<any[]>([]);
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [loadingSchedule, setLoadingSchedule] = useState(false);

  React.useEffect(() => {
    if (visible && specialist.id) {
      fetchSchedule(specialist.id);
    }
  }, [visible, specialist.id]);

  const DEFAULT_SCHEDULE = [
    { day: 'Monday', start: '09:00', end: '17:00', active: true },
    { day: 'Tuesday', start: '09:00', end: '17:00', active: true },
    { day: 'Wednesday', start: '09:00', end: '17:00', active: true },
    { day: 'Thursday', start: '09:00', end: '17:00', active: true },
    { day: 'Friday', start: '09:00', end: '17:00', active: true },
  ];

  React.useEffect(() => {
    // Re-run whenever date or schedule changes
    updateSlotsForDate(selectedDate, schedule);
  }, [selectedDate, schedule]);

  const fetchSchedule = async (physioId: string) => {
    setLoadingSchedule(true);
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (!token) return;

      const response = await fetch(`${API_URL}/physio/${physioId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        // Use the physio's schedule if set, otherwise fall back to default
        const fetchedSchedule = (data.schedule && data.schedule.length > 0)
          ? data.schedule
          : DEFAULT_SCHEDULE;
        setSchedule(fetchedSchedule);
      } else {
        // Could not fetch – use default so user can still book
        setSchedule(DEFAULT_SCHEDULE);
      }
    } catch (error) {
      console.error('Error fetching schedule:', error);
      // Network error – still allow booking with default slots
      setSchedule(DEFAULT_SCHEDULE);
    } finally {
      setLoadingSchedule(false);
    }
  };

  const updateSlotsForDate = (date: string, sched: any[]) => {
    const effectiveSched = (sched && sched.length > 0) ? sched : DEFAULT_SCHEDULE;
    const dayName = new Date(date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long' });
    const daySchedule = effectiveSched.find((s: any) => s.day === dayName);

    if (daySchedule && daySchedule.active) {
      const slots = generateTimeSlots(daySchedule.start, daySchedule.end);
      setAvailableSlots(slots);
      // Select first available slot if current selection is invalid
      if (!slots.includes(selectedTime)) {
        setSelectedTime(slots[0] || '');
      }
    } else {
      setAvailableSlots([]);
      setSelectedTime('');
    }
  };

  const generateTimeSlots = (start: string, end: string) => {
    const slots = [];
    let [startHour, startMinute] = start.split(':').map(Number);
    const [endHour, endMinute] = end.split(':').map(Number);

    let current = new Date();
    current.setHours(startHour, startMinute, 0);

    const endTime = new Date();
    endTime.setHours(endHour, endMinute, 0);

    while (current < endTime) {
      const timeString = current.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
      slots.push(timeString);
      current.setMinutes(current.getMinutes() + 30); // 30 minute intervals for more flexibility
    }
    return slots;
  };

  const getMarkedDates = () => {
    const marked: any = {
      [selectedDate]: { selected: true, selectedColor: '#14B8A6' }
    };

    // Disable past dates
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Mark disabled days based on schedule
    if (schedule.length > 0) {
      // We'll just mark the next 30 days for now as an example
      for (let i = 0; i < 60; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() + i);
        const dateString = d.toISOString().split('T')[0];
        const dayName = d.toLocaleDateString('en-US', { weekday: 'long' });

        const daySchedule = schedule.find(s => s.day === dayName);

        if (daySchedule && !daySchedule.active) {
          marked[dateString] = { disabled: true, disableTouchEvent: true, textColor: '#d9e1e8' };
        }
      }
    }

    return marked;
  };

  // Share Data State
  const [sharedFields, setSharedFields] = useState({
    name: true,
    age: true,
    height: true,
    weight: true,
    medicalHistory: true
  });
  const [uploadedFiles, setUploadedFiles] = useState<any[]>([]);

  // Card Details State
  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardHolderName, setCardHolderName] = useState('');
  const [policyAccepted, setPolicyAccepted] = useState(false);

  const [isProcessing, setIsProcessing] = useState(false);

  // Platinum member status (in real app, this would come from user context)
  const isPlatinumMember = false; // Defaulting to false for more realistic pricing
  const regularPrice = 3000; // Set to a realistic 3000 PKR
  const platinumDiscount = isPlatinumMember ? 0.2 : 0; // 20% discount if platinum
  const finalPrice = Math.round(regularPrice * (1 - platinumDiscount));

  const timeSlots = ['09:00', '10:00', '11:00', '14:00', '14:30', '15:00', '16:00', '17:00'];

  const handleConfirmDatetime = () => {
    setStep('shareData');
  };

  const handleConfirmShareData = () => {
    setStep('payment');
  };

  const handleFilePick = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'text/csv', 'application/vnd.ms-excel'],
        copyToCacheDirectory: true,
        multiple: true
      });

      if (!result.canceled && result.assets) {
        setUploadedFiles([...uploadedFiles, ...result.assets]);
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to pick file');
    }
  };

  const removeFile = (index: number) => {
    const newFiles = [...uploadedFiles];
    newFiles.splice(index, 1);
    setUploadedFiles(newFiles);
  };

  const toggleSharedField = (field: keyof typeof sharedFields) => {
    setSharedFields(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const uploadFileToBackend = async (file: any, token: string) => {
    const formData = new FormData();
    formData.append('file', {
      uri: file.uri,
      name: file.name,
      type: file.mimeType || 'application/octet-stream'
    } as any);

    const response = await fetch(`${API_URL}/auth/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      },
      body: formData
    });

    const json = await response.json();
    if (!json.success) throw new Error(json.message);
    return { name: file.name, url: json.url, fileType: file.mimeType };
  };

  const handlePayment = async () => {
    // Validation
    if (!cardNumber || !expiryDate || !cvv || !cardHolderName) {
      Alert.alert('Missing Information', 'Please fill in all card details.');
      return;
    }
    if (!policyAccepted) {
      Alert.alert('Policy Required', 'Please accept the refund and cancellation policy.');
      return;
    }

    // Basic Card Validation (Regex)
    const cleanCardNumber = cardNumber.replace(/\s/g, '');
    if (!/^\d{16}$/.test(cleanCardNumber)) {
      Alert.alert('Invalid Card', 'Card number must be 16 digits.');
      return;
    }

    // Expiry Date Validation (MM/YY)
    const expiryRegex = /^(0[1-9]|1[0-2])\/([0-9]{2})$/;
    if (!expiryRegex.test(expiryDate)) {
      Alert.alert('Invalid Date', 'Expiry date must be in MM/YY format.');
      return;
    }

    const [expMonth, expYear] = expiryDate.split('/').map(Number);
    const now = new Date();
    const currentYear = parseInt(now.getFullYear().toString().slice(-2));
    const currentMonth = now.getMonth() + 1;

    if (expYear < currentYear || (expYear === currentYear && expMonth < currentMonth)) {
      Alert.alert('Card Expired', 'The card has expired.');
      return;
    }

    // CVV Validation (3 or 4 digits)
    if (!/^\d{3,4}$/.test(cvv)) {
      Alert.alert('Invalid CVV', 'CVV must be 3 or 4 digits.');
      return;
    }

    try {
      setIsProcessing(true);
      const token = await AsyncStorage.getItem('authToken');
      if (!token) {
        Alert.alert('Error', 'Not authenticated');
        return;
      }

      // 1. Upload Files
      const sharedAttachments = [];
      for (const file of uploadedFiles) {
        const uploaded = await uploadFileToBackend(file, token);
        sharedAttachments.push(uploaded);
      }

      // 2. Create Appointment
      const payload = {
        physiotherapistId: specialist.id || '1', // Fallback for mock
        // Construct proper ISO date
        date: (() => {
          try {
            const [year, month, day] = selectedDate.split('-').map(Number);
            const [hours, minutes] = selectedTime.split(':').map(Number);
            // Note: Month is 0-indexed in JS Date
            const d = new Date(year, month - 1, day, hours, minutes, 0);
            return d.toISOString();
          } catch (e) {
            console.error("Date construction error", e);
            return new Date().toISOString(); // Fallback
          }
        })(),
        type: 'General Consultation',
        amount: finalPrice,
        paymentIntentId: 'mock_payment_id_' + Date.now(),
        refundPolicyAccepted: policyAccepted,
        sharedFields,
        sharedAttachments
      };

      console.log('Sending Appointment Payload:', JSON.stringify(payload)); // DEBUG LOG

      const response = await fetch(`${API_URL}/appointments/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const json = await response.json();

      if (json.success) {
        setStep('success');
        if (onBookingSuccess) onBookingSuccess();
      } else {
        Alert.alert('Booking Failed', json.message || 'Unknown error');
      }

    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to process booking');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClose = () => {
    if (step === 'success') {
      onClose();
    } else {
      Alert.alert(
        'Cancel Booking',
        'Are you sure you want to cancel the booking?',
        [
          { text: 'No', style: 'cancel' },
          { text: 'Yes', onPress: onClose }
        ]
      );
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.modalContainer}
      >
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <View>
              <Text style={styles.modalTitle}>Book Appointment</Text>
              <Text style={styles.modalSubtitle}>
                {step === 'datetime' ? 'Select Date & Time' :
                  step === 'shareData' ? 'Share Your Data' :
                    step === 'payment' ? 'Payment' : 'Confirmed'}
              </Text>
            </View>
            <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
              <X size={24} color="#64748B" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
            {step === 'datetime' && (
              <View style={styles.stepContainer}>
                {/* Doctor Info */}
                <View style={styles.doctorCard}>
                  <Text style={styles.doctorAvatar}>{specialist.avatar}</Text>
                  <View>
                    <Text style={styles.doctorName}>{specialist.name}</Text>
                    <Text style={styles.doctorSpecialty}>{specialist.specialty}</Text>
                  </View>
                </View>

                {/* Calendar */}
                <Text style={styles.label}>Select Date</Text>
                <Calendar
                  minDate={new Date().toISOString().split('T')[0]}
                  onDayPress={(day: any) => setSelectedDate(day.dateString)}
                  markedDates={getMarkedDates()}
                  theme={{
                    todayTextColor: '#14B8A6',
                    arrowColor: '#14B8A6',
                  }}
                  style={styles.calendar}
                />

                {/* Time Slots */}
                <Text style={styles.label}>Select Time</Text>
                {loadingSchedule ? (
                  <ActivityIndicator size="small" color="#14B8A6" />
                ) : availableSlots.length > 0 ? (
                  <View style={styles.timeGrid}>
                    {availableSlots.map((time) => (
                      <TouchableOpacity
                        key={time}
                        onPress={() => setSelectedTime(time)}
                        style={[
                          styles.timeSlot,
                          selectedTime === time ? styles.activeTimeSlot : styles.inactiveTimeSlot
                        ]}
                      >
                        <Text style={[
                          styles.timeText,
                          selectedTime === time ? styles.activeTimeText : styles.inactiveTimeText
                        ]}>
                          {time}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                ) : (
                  <Text style={styles.noSlotsText}>No slots available for this date.</Text>
                )}

                <View style={styles.feeCard}>
                  <View style={styles.feeRow}>
                    <Text style={styles.feeLabel}>Consultation Fee</Text>
                    <Text style={styles.feeAmount}>PKR {finalPrice}</Text>
                  </View>
                  <Text style={styles.feeSubtext}>30 minutes session</Text>
                </View>

                <TouchableOpacity
                  onPress={handleConfirmDatetime}
                  style={styles.continueButton}
                >
                  <Text style={styles.continueButtonText}>Continue to Data Sharing</Text>
                </TouchableOpacity>
              </View>
            )}

            {step === 'shareData' && (
              <View style={styles.stepContainer}>
                <Text style={styles.sectionDescription}>
                  Select the information you want to share with {specialist.name} for better diagnosis.
                </Text>

                {/* Shared Fields */}
                <View style={styles.fieldsContainer}>
                  {Object.entries(sharedFields).map(([key, value]) => (
                    <TouchableOpacity
                      key={key}
                      style={styles.checkboxRow}
                      onPress={() => toggleSharedField(key as any)}
                    >
                      {value ?
                        <CheckSquare size={20} color="#14B8A6" /> :
                        <Square size={20} color="#94A3B8" />
                      }
                      <Text style={styles.checkboxLabel}>
                        {key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1')}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* File Upload */}
                <View style={styles.uploadSection}>
                  <Text style={styles.label}>Add Extra Reports (PDF/CSV)</Text>
                  <TouchableOpacity style={styles.uploadButton} onPress={handleFilePick}>
                    <Upload size={20} color="#14B8A6" />
                    <Text style={styles.uploadButtonText}>Upload File</Text>
                  </TouchableOpacity>

                  {uploadedFiles.map((file, index) => (
                    <View key={index} style={styles.fileItem}>
                      <View style={styles.fileInfo}>
                        <FileText size={16} color="#64748B" />
                        <Text style={styles.fileName} numberOfLines={1}>{file.name}</Text>
                      </View>
                      <TouchableOpacity onPress={() => removeFile(index)}>
                        <X size={16} color="#EF4444" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>

                <TouchableOpacity
                  onPress={handleConfirmShareData}
                  style={styles.continueButton}
                >
                  <Text style={styles.continueButtonText}>Continue to Payment</Text>
                </TouchableOpacity>
              </View>
            )}

            {step === 'payment' && (
              <View style={styles.stepContainer}>
                {isPlatinumMember && (
                  <View style={styles.platinumBadge}>
                    <Text style={styles.crownIcon}>👑</Text>
                    <View style={styles.platinumInfo}>
                      <Text style={styles.platinumTitle}>Platinum Member Discount</Text>
                      <Text style={styles.platinumSubtitle}>Saving 20% on this appointment</Text>
                    </View>
                    <Text style={styles.platinumAmount}>-PKR {Math.round(regularPrice * platinumDiscount)}</Text>
                  </View>
                )}

                <View style={styles.summaryCard}>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Doctor</Text>
                    <Text style={styles.summaryValue}>{specialist.name}</Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Date</Text>
                    <Text style={styles.summaryValue}>{formatDate(selectedDate)}</Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Time</Text>
                    <Text style={styles.summaryValue}>{selectedTime}</Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Data Shared</Text>
                    <Text style={styles.summaryValue}>
                      {Object.values(sharedFields).filter(Boolean).length} fields, {uploadedFiles.length} files
                    </Text>
                  </View>

                  <View style={styles.divider} />
                  <View style={styles.summaryRow}>
                    <Text style={styles.totalLabel}>Total</Text>
                    <Text style={styles.totalValue}>PKR {finalPrice}</Text>
                  </View>
                </View>

                <View>
                  <Text style={styles.sectionTitle}>Select Payment Method</Text>
                  <View style={styles.paymentMethodsContainer}>
                    <TouchableOpacity
                      onPress={() => setPaymentMethod('card')}
                      style={[
                        styles.paymentMethodButton,
                        paymentMethod === 'card' ? styles.activePaymentMethod : styles.inactivePaymentMethod
                      ]}
                    >
                      <CreditCard size={20} color={paymentMethod === 'card' ? '#2563EB' : '#64748B'} />
                      <View style={styles.paymentMethodInfo}>
                        <Text style={styles.paymentMethodTitle}>Credit/Debit Card</Text>
                        <Text style={styles.paymentMethodSubtitle}>Visa, Mastercard, Amex</Text>
                      </View>
                      {paymentMethod === 'card' && (
                        <View style={styles.radioButton}>
                          <View style={styles.radioButtonInner} />
                        </View>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>

                {paymentMethod === 'card' && (
                  <View style={styles.cardDetails}>
                    <TextInput
                      placeholder="Card Number"
                      placeholderTextColor="#94A3B8"
                      style={styles.input}
                      value={cardNumber}
                      onChangeText={setCardNumber}
                      keyboardType="numeric"
                    />
                    <View style={styles.cardRow}>
                      <TextInput
                        placeholder="MM/YY"
                        placeholderTextColor="#94A3B8"
                        style={[styles.input, { flex: 1 }]}
                        value={expiryDate}
                        onChangeText={setExpiryDate}
                      />
                      <TextInput
                        placeholder="CVV"
                        placeholderTextColor="#94A3B8"
                        style={[styles.input, { flex: 1 }]}
                        value={cvv}
                        onChangeText={setCvv}
                        keyboardType="numeric"
                        secureTextEntry
                      />
                    </View>
                    <TextInput
                      placeholder="Card Holder Name"
                      placeholderTextColor="#94A3B8"
                      style={styles.input}
                      value={cardHolderName}
                      onChangeText={setCardHolderName}
                    />
                  </View>
                )}

                <TouchableOpacity
                  style={styles.policyRow}
                  onPress={() => setPolicyAccepted(!policyAccepted)}
                >
                  <View style={[styles.checkbox, policyAccepted && styles.checkboxChecked]}>
                    {policyAccepted && <CheckSquare size={14} color="white" />}
                  </View>
                  <Text style={styles.policyText}>
                    I accept the refund and cancellation policy
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handlePayment}
                  disabled={isProcessing}
                  style={[styles.payButton, isProcessing && styles.disabledButton]}
                >
                  {isProcessing ? (
                    <ActivityIndicator color="white" />
                  ) : (
                    <Text style={styles.payButtonText}>Pay & Book Appointment</Text>
                  )}
                </TouchableOpacity>
              </View>
            )}

            {step === 'success' && (
              <View style={[styles.stepContainer, { alignItems: 'center', justifyContent: 'center', paddingVertical: 40 }]}>
                <View style={styles.successIconContainer}>
                  <CheckCircle size={80} color="#10B981" />
                </View>
                <Text style={styles.successTitle}>Booking Confirmed!</Text>
                <Text style={styles.successSubtitle}>
                  Your appointment with {specialist.name} has been successfully booked for an online consultation.
                </Text>
                
                <View style={styles.meetInfoCard}>
                  <Video size={20} color="#2563EB" />
                  <Text style={styles.meetInfoText}>
                    Google Meet link has been sent to your email. Please check your inbox for joining instructions.
                  </Text>
                </View>

                <TouchableOpacity 
                  style={styles.doneButton}
                  onPress={onClose}
                >
                  <Text style={styles.doneButtonText}>Done</Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: '90%',
    width: '100%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 2,
  },
  closeButton: {
    padding: 4,
  },
  modalBody: {
    flex: 1,
  },
  stepContainer: {
    padding: 20,
    gap: 20,
  },
  doctorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 16,
    backgroundColor: '#F0FDFA',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CCFBF1',
  },
  doctorAvatar: {
    fontSize: 32,
  },
  doctorName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
  },
  doctorSpecialty: {
    fontSize: 13,
    color: '#64748B',
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#0F172A',
    marginBottom: 8,
  },
  calendar: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingBottom: 8,
  },
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  timeSlot: {
    width: '30%',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeTimeSlot: {
    backgroundColor: '#14B8A6',
  },
  inactiveTimeSlot: {
    backgroundColor: '#F1F5F9',
  },
  timeText: {
    fontSize: 14,
    fontWeight: '500',
  },
  activeTimeText: {
    color: '#FFFFFF',
  },
  inactiveTimeText: {
    color: '#0F172A',
  },
  feeCard: {
    backgroundColor: '#EFF6FF',
    borderRadius: 16,
    padding: 16,
  },
  feeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  feeLabel: {
    fontSize: 14,
    color: '#0F172A',
  },
  feeAmount: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2563EB',
  },
  feeSubtext: {
    fontSize: 12,
    color: '#64748B',
  },
  noSlotsText: {
    textAlign: 'center',
    color: '#EF4444',
    marginVertical: 20,
    fontSize: 14,
  },
  continueButton: {
    width: '100%',
    backgroundColor: '#14B8A6',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  continueButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '500',
  },
  sectionDescription: {
    fontSize: 14,
    color: '#64748B',
    lineHeight: 20,
  },
  fieldsContainer: {
    gap: 12,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  checkboxLabel: {
    fontSize: 15,
    color: '#0F172A',
    fontWeight: '500',
  },
  uploadSection: {
    gap: 12,
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: '#14B8A6',
    borderStyle: 'dashed',
    borderRadius: 12,
    backgroundColor: '#F0FDFA',
  },
  uploadButtonText: {
    color: '#14B8A6',
    fontWeight: '500',
  },
  fileItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
  },
  fileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  fileName: {
    fontSize: 14,
    color: '#0F172A',
    flex: 1,
  },
  platinumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FDF4FF',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FAE8FF',
  },
  crownIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  platinumInfo: {
    flex: 1,
  },
  platinumTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#86198F',
  },
  platinumSubtitle: {
    fontSize: 12,
    color: '#A21CAF',
  },
  platinumAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#86198F',
  },
  summaryCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#64748B',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#0F172A',
    textAlign: 'right',
    flex: 1,
    marginLeft: 16,
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 12,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 12,
  },
  paymentMethodsContainer: {
    gap: 12,
  },
  paymentMethodButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'white',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 12,
  },
  activePaymentMethod: {
    borderColor: '#2563EB',
    backgroundColor: '#EFF6FF',
  },
  inactivePaymentMethod: {
    borderColor: '#E2E8F0',
  },
  paymentMethodInfo: {
    flex: 1,
  },
  paymentMethodTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#0F172A',
  },
  paymentMethodSubtitle: {
    fontSize: 12,
    color: '#64748B',
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioButtonInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#2563EB',
  },
  cardDetails: {
    gap: 12,
  },
  input: {
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#0F172A',
  },
  cardRow: {
    flexDirection: 'row',
    gap: 12,
  },
  policyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#14B8A6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#14B8A6',
  },
  policyText: {
    fontSize: 13,
    color: '#64748B',
    flex: 1,
  },
  payButton: {
    width: '100%',
    backgroundColor: '#2563EB',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 12,
  },
  disabledButton: {
    opacity: 0.7,
  },
  payButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  successIconContainer: {
    marginBottom: 20,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 10,
    textAlign: 'center',
  },
  successSubtitle: {
    fontSize: 16,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  meetInfoCard: {
    flexDirection: 'row',
    backgroundColor: '#EFF6FF',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DBEAFE',
    gap: 12,
    marginBottom: 32,
    marginHorizontal: 10,
  },
  meetInfoText: {
    flex: 1,
    fontSize: 14,
    color: '#1E40AF',
    lineHeight: 20,
  },
  doneButton: {
    backgroundColor: '#14B8A6',
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
  },
  doneButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});
