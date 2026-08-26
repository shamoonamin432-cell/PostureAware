import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Alert, Modal, Platform } from 'react-native';
import { ArrowLeft, Calendar, Clock, CheckCircle, XCircle, MessageSquare, Star, ChevronDown, Edit2 } from 'lucide-react-native';
import { theme } from '../theme';
import AsyncStorage from '@react-native-async-storage/async-storage';
import RescheduleModal from './RescheduleModal';
import { API_URL } from '../config/api';

interface AppointmentsScreenProps {
  onBack: () => void;
  onBookNew: () => void;
}

interface Appointment {
  id: string;
  physiotherapistId: string; // Added
  physiotherapistName: string;
  physiotherapistImage: string;
  date: string;
  time: string;
  status: 'confirmed' | 'completed' | 'pending' | 'cancelled';
  type: string;
  hasFeedback?: boolean;
  cancellationReason?: string;
  cancellationDate?: string;
  amount?: number;
}

interface CancellationRequestStatus {
  _id: string;
  appointmentId: string;
  status: 'pending' | 'approved' | 'rejected';
  adminResponse?: string;
}

export default function AppointmentsScreen({ onBack, onBookNew }: AppointmentsScreenProps) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [availablePhysios, setAvailablePhysios] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'completed'>('upcoming');
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [rating, setRating] = useState(0);
  const [feedbackText, setFeedbackText] = useState('');
  const [cancellationReason, setCancellationReason] = useState('');
  const [selectedCancelReason, setSelectedCancelReason] = useState('');
  const [showReasonDropdown, setShowReasonDropdown] = useState(false);
  const [requestStatuses, setRequestStatuses] = useState<CancellationRequestStatus[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [subscriptionEndDate, setSubscriptionEndDate] = useState<string | null>(null);

  const cancelReasons = [
    'Schedule conflict',
    'Feeling better',
    'Found another provider',
    'Financial reasons',
    'Emergency',
    'Other'
  ];

  const fetchAppointments = async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (!token) {
        console.log('No token found');
        return;
      }

      const response = await fetch(`${API_URL}/appointments/my-appointments`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const json = await response.json();

      if (json.success) {
        const mappedApps = json.data.map((item: any) => ({
          id: item._id,
          physiotherapistId: item.physiotherapistId?._id || item.physiotherapistId || '', // Map ID
          physiotherapistName: item.physiotherapistId?.userId?.name || item.physiotherapistId?.name || 'Unknown Physio',
          physiotherapistImage: '/api/placeholder/60/60',
          date: item.date.split('T')[0],
          time: new Date(item.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: item.status === 'booked' ? 'confirmed' : item.status,
          type: item.type,
          amount: item.amount,
          cancellationReason: item.cancellationReason,
          cancellationDate: item.cancelledAt,
          hasFeedback: !!item.feedbackId, // Check if feedback exists
        }));
        setAppointments(mappedApps);
      } else {
        Alert.alert('Error', json.message || 'Failed to fetch appointments');
      }
    } catch (error) {
      console.error('Failed to fetch appointments:', error);
      Alert.alert('Fetch Error', `Could not fetch appointments: ${error instanceof Error ? error.message : String(error)}`);
    }
  };

  const fetchPhysios = async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (!token) return;

      const response = await fetch(`${API_URL}/physio/all`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();

      if (Array.isArray(data)) {
        const physios = data.map((p: any) => ({
          id: p._id,
          name: p.userId?.name || 'Unknown',
          specialty: p.specialization,
          avatar: 'SJ'
        }));
        setAvailablePhysios(physios);
      }
    } catch (error) {
      console.error('Failed to fetch physios:', error);
    }
  };

  const fetchUserProfile = async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (!token) return;

      const response = await fetch(`${API_URL}/auth/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();

      if (response.ok) {
        setSubscriptionEndDate(data.subscriptionEndDate);
      }
    } catch (error) {
      console.error('Failed to fetch user profile:', error);
    }
  };

  useEffect(() => {
    fetchAppointments();
    fetchPhysios();
    fetchUserProfile();

    const fetchMyRequests = async () => {
      try {
        const token = await AsyncStorage.getItem('authToken');
        if (!token) {
          return;
        }
        const response = await fetch(`${API_URL}/cancellations/mine`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (!response.ok) {
          return;
        }
        const json = await response.json();
        const data: CancellationRequestStatus[] = (json.data || []).map((item: any) => ({
          _id: item._id,
          appointmentId: item.appointmentId,
          status: item.status,
          adminResponse: item.adminResponse,
        }));
        setRequestStatuses(data);
      } catch {
        // Silent fail – user can still view appointments
      }
    };

    fetchMyRequests();
  }, []);

  const upcomingAppointments = appointments.filter(a =>
    a.status === 'confirmed' || a.status === 'pending'
  );

  const completedAppointments = appointments.filter(a =>
    a.status === 'completed' || a.status === 'cancelled'
  );

  const handleCancelAppointment = async (appointment: Appointment) => {
    const id = appointment.id;
    // 1. Check Refund Eligibility First
    try {
      const token = await AsyncStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/appointments/${id}/check-refund`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();

      if (data.success) {
        const { refundPercentage } = data;

        let message = `Refund Policy: You will receive a ${refundPercentage}% refund.`;
        if (refundPercentage === 0) {
          message = "Refund Policy: No refund applicable (less than 50% time remaining).";
        }

        Alert.alert(
          'Cancel Appointment',
          `${message}\n\nAre you sure you want to cancel?`,
          [
            { text: 'No', style: 'cancel' },
            {
              text: 'Yes, Cancel',
              style: 'destructive',
              onPress: () => processCancellation(id, refundPercentage === 0)
            }
          ]
        );
      } else {
        Alert.alert('Error', data.message || 'Could not check cancellation eligibility');
      }

    } catch (error) {
      Alert.alert(
        'Cancel Appointment',
        'Are you sure you want to cancel this appointment?',
        [
          { text: 'No', style: 'cancel' },
          {
            text: 'Yes, Cancel',
            style: 'destructive',
            onPress: () => {
              Alert.alert('Cancelled', 'Appointment cancelled (Local)');
            }
          }
        ]
      );
    }
  };

  const processCancellation = async (id: string, confirmNoRefund: boolean) => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/appointments/${id}/cancel`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          reason: 'User requested cancellation',
          confirmNoRefund
        })
      });
      const result = await response.json();
      if (result.success) {
        Alert.alert('Cancelled', `Appointment cancelled. Refund Status: ${result.data.refundStatus}`);
        fetchAppointments(); // Refresh list immediately so the cancelled appointment disappears
      } else {
        Alert.alert('Error', result.message);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to cancel appointment');
    }
  };

  const submitCancellation = async () => {
    const reason = selectedCancelReason === 'Other' ? cancellationReason : selectedCancelReason;

    if (!reason || reason.trim() === '') {
      Alert.alert('Error', 'Please provide a reason for cancellation');
      return;
    }

    if (!selectedAppointment) {
      return;
    }

    try {
      setSubmitting(true);
      const token = await AsyncStorage.getItem('authToken');
      if (!token) {
        Alert.alert('Not logged in', 'Please log in again to submit a cancellation request.');
        setSubmitting(false);
        return;
      }

      const response = await fetch(`${API_URL}/cancellations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          appointmentId: selectedAppointment.id,
          reason,
          paymentTransactionId: selectedAppointment.id,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        Alert.alert('Error', errorText || 'Failed to submit cancellation request');
        setSubmitting(false);
        return;
      }

      const json = await response.json();
      const newRequest: CancellationRequestStatus = {
        _id: json.data._id,
        appointmentId: json.data.appointmentId,
        status: json.data.status,
        adminResponse: json.data.adminResponse,
      };
      setRequestStatuses(prev => [newRequest, ...prev]);

      Alert.alert(
        'Success',
        'Cancellation request submitted successfully.\n\nYour request has been sent to the admin for refund processing.'
      );

      setShowCancelModal(false);
      setSelectedCancelReason('');
      setCancellationReason('');
      setSelectedAppointment(null);
    } catch {
      Alert.alert('Error', 'Failed to submit cancellation request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitFeedback = async () => {
    if (rating === 0) {
      Alert.alert('Error', 'Please select a rating');
      return;
    }

    if (!selectedAppointment) return;

    try {
      const token = await AsyncStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/feedback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          physiotherapistId: selectedAppointment.physiotherapistId,
          appointmentId: selectedAppointment.id,
          rating,
          message: feedbackText || 'No comment'
        })
      });

      const data = await response.json();

      if (response.ok) {
        Alert.alert('Success', 'Feedback submitted successfully!');
        setShowFeedbackModal(false);
        setRating(0);
        setFeedbackText('');
        fetchAppointments(); // Refresh to update hasFeedback status
      } else {
        Alert.alert('Error', data.message || 'Failed to submit feedback');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to connect to server');
    }
  };

  const handleReschedule = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setShowRescheduleModal(true);
  };

  const handleRescheduleConfirm = async (appointmentId: string, newDate: string, newTime: string, newTherapist: string, newSpecialty: string, newTherapistId?: string) => {
    try {
      const token = await AsyncStorage.getItem('authToken');

      // Combine date and time
      // newDate is YYYY-MM-DD
      // newTime is e.g. "09:00 AM"
      const [year, month, day] = newDate.split('-').map(Number);
      const [timePart, ampm] = newTime.split(' ');
      let [hours, minutes] = timePart.split(':').map(Number);
      if (ampm === 'PM' && hours < 12) hours += 12;
      if (ampm === 'AM' && hours === 12) hours = 0;

      const combinedDate = new Date(year, month - 1, day, hours, minutes);

      const response = await fetch(`${API_URL}/appointments/${appointmentId}/reschedule`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          date: combinedDate.toISOString(),
          physiotherapistId: newTherapistId // Use the ID passed from modal
        })
      });

      const json = await response.json();

      if (json.success) {
        Alert.alert('Success', 'Appointment rescheduled successfully');
        setShowRescheduleModal(false);
        setSelectedAppointment(null);
        fetchAppointments(); // Refresh list to show updated data
      } else {
        Alert.alert('Error', json.message || 'Failed to reschedule');
      }

    } catch (error) {
      Alert.alert('Error', 'Failed to connect to server');
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const getRequestStatusForAppointment = (appointmentId: string) => {
    return requestStatuses.find(r => r.appointmentId === appointmentId);
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('');
  };

  return (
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
          <Text style={styles.headerTitle}>Appointments</Text>
        </View>

        {/* Tabs */}
        <View style={styles.tabsContainer}>
          <TouchableOpacity
            onPress={() => setActiveTab('upcoming')}
            style={[
              styles.tabButton,
              activeTab === 'upcoming' ? styles.activeTabButton : styles.inactiveTabButton
            ]}
          >
            <Text style={[
              styles.tabText,
              activeTab === 'upcoming' ? styles.activeTabText : styles.inactiveTabText
            ]}>
              Upcoming
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setActiveTab('completed')}
            style={[
              styles.tabButton,
              activeTab === 'completed' ? styles.activeTabButton : styles.inactiveTabButton
            ]}
          >
            <Text style={[
              styles.tabText,
              activeTab === 'completed' ? styles.activeTabText : styles.inactiveTabText
            ]}>
              Completed
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Content */}
      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        {activeTab === 'upcoming' && (
          <View style={styles.listContainer}>
            {upcomingAppointments.map((appointment) => (
              <View key={appointment.id} style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                      {getInitials(appointment.physiotherapistName)}
                    </Text>
                  </View>
                  <View style={styles.cardInfo}>
                    <Text style={styles.doctorName}>{appointment.physiotherapistName}</Text>
                    <Text style={styles.appointmentType}>{appointment.type}</Text>
                    <View style={styles.dateTimeContainer}>
                      <View style={styles.iconText}>
                        <Calendar size={14} color="#64748B" />
                        <Text style={styles.dateTimeText}>{formatDate(appointment.date)}</Text>
                      </View>
                      <View style={styles.iconText}>
                        <Clock size={14} color="#64748B" />
                        <Text style={styles.dateTimeText}>{appointment.time}</Text>
                      </View>
                    </View>
                    {getRequestStatusForAppointment(appointment.id) && (
                      <Text style={styles.cancellationStatusText}>
                        Cancellation: {getRequestStatusForAppointment(appointment.id)?.status}
                      </Text>
                    )}
                  </View>
                  <View style={styles.statusBadge}>
                    <CheckCircle size={14} color="#16A34A" />
                    <Text style={styles.statusText}>Confirmed</Text>
                  </View>
                </View>

                {/* Action Buttons */}
                <View style={{ flexDirection: 'row', gap: 12, marginTop: 16 }}>
                  <TouchableOpacity
                    onPress={() => handleReschedule(appointment)}
                    style={[styles.cancelButton, { flex: 1, marginTop: 0, borderColor: theme.colors.text.secondary }]}
                  >
                    <Edit2 size={16} color={theme.colors.text.secondary} />
                    <Text style={[styles.cancelButtonText, { color: theme.colors.text.secondary }]}>Reschedule</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => handleCancelAppointment(appointment)}
                    style={[styles.cancelButton, { flex: 1, marginTop: 0 }]}
                  >
                    <XCircle size={16} color="#2563EB" />
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}

            {upcomingAppointments.length === 0 && (
              <View style={styles.emptyState}>
                <Calendar size={48} color="#D1D5DB" style={styles.emptyIcon} />
                <Text style={styles.emptyText}>No upcoming appointments</Text>
                <TouchableOpacity
                  onPress={onBookNew}
                  style={styles.bookButton}
                >
                  <Text style={styles.bookButtonText}>Book Appointment</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

        {activeTab === 'completed' && (
          <View style={styles.listContainer}>
            {completedAppointments.map((appointment) => (
              <View key={appointment.id} style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={[styles.avatar, styles.grayAvatar]}>
                    <Text style={styles.avatarText}>
                      {getInitials(appointment.physiotherapistName)}
                    </Text>
                  </View>
                  <View style={styles.cardInfo}>
                    <Text style={styles.doctorName}>{appointment.physiotherapistName}</Text>
                    <Text style={styles.appointmentType}>{appointment.type}</Text>
                    <View style={styles.dateTimeContainer}>
                      <View style={styles.iconText}>
                        <Calendar size={14} color="#64748B" />
                        <Text style={styles.dateTimeText}>{formatDate(appointment.date)}</Text>
                      </View>
                      <View style={styles.iconText}>
                        <Clock size={14} color="#64748B" />
                        <Text style={styles.dateTimeText}>{appointment.time}</Text>
                      </View>
                    </View>
                  </View>
                </View>

                {!appointment.hasFeedback && (
                  <TouchableOpacity
                    onPress={() => {
                      setSelectedAppointment(appointment);
                      setShowFeedbackModal(true);
                    }}
                    style={styles.feedbackButton}
                  >
                    <MessageSquare size={16} color="#2563EB" />
                    <Text style={styles.feedbackButtonText}>Give Feedback</Text>
                  </TouchableOpacity>
                )}

                {appointment.hasFeedback && (
                  <View style={styles.feedbackSubmitted}>
                    <CheckCircle size={14} color="#16A34A" />
                    <Text style={styles.feedbackSubmittedText}>Feedback submitted</Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Book New Appointment Button */}
      {activeTab === 'upcoming' && upcomingAppointments.length > 0 && (
        <View style={styles.floatingButtonContainer}>
          <TouchableOpacity
            onPress={onBookNew}
            style={styles.floatingBookButton}
          >
            <Text style={styles.floatingBookButtonText}>Book New Appointment</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Feedback Modal */}
      <Modal
        visible={showFeedbackModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowFeedbackModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Rate Your Appointment</Text>
            <Text style={styles.modalSubtitle}>
              How was your session with {selectedAppointment?.physiotherapistName}?
            </Text>

            {/* Star Rating */}
            <View style={styles.starContainer}>
              {[1, 2, 3, 4, 5].map((star) => (
                <TouchableOpacity
                  key={star}
                  onPress={() => setRating(star)}
                  style={styles.starButton}
                >
                  <Star
                    size={32}
                    color={star <= rating ? theme.colors.warning : theme.colors.border}
                    fill={star <= rating ? theme.colors.warning : 'none'}
                  />
                </TouchableOpacity>
              ))}
            </View>

            {/* Feedback Text */}
            <TextInput
              value={feedbackText}
              onChangeText={setFeedbackText}
              placeholder="Share your experience (optional)"
              placeholderTextColor={theme.colors.text.tertiary}
              multiline
              style={styles.textArea}
              textAlignVertical="top"
            />

            {/* Buttons */}
            <View style={styles.modalButtons}>
              <TouchableOpacity
                onPress={() => {
                  setShowFeedbackModal(false);
                  setRating(0);
                  setFeedbackText('');
                }}
                style={styles.modalCancelButton}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSubmitFeedback}
                style={styles.modalSubmitButton}
              >
                <Text style={styles.modalSubmitText}>Submit</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Cancel Modal */}
      <Modal
        visible={showCancelModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowCancelModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Cancel Appointment</Text>
            <Text style={styles.modalSubtitle}>
              Are you sure you want to cancel your appointment with {selectedAppointment?.physiotherapistName}?
            </Text>

            {/* Cancel Reason */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Reason for cancellation:</Text>

              <TouchableOpacity
                style={styles.dropdownButton}
                onPress={() => setShowReasonDropdown(!showReasonDropdown)}
              >
                <Text style={[
                  styles.dropdownButtonText,
                  !selectedCancelReason && styles.placeholderText
                ]}>
                  {selectedCancelReason || 'Select a reason'}
                </Text>
                <ChevronDown size={20} color={theme.colors.text.secondary} />
              </TouchableOpacity>

              {showReasonDropdown && (
                <View style={styles.dropdownList}>
                  {cancelReasons.map((reason) => (
                    <TouchableOpacity
                      key={reason}
                      style={styles.dropdownItem}
                      onPress={() => {
                        setSelectedCancelReason(reason);
                        setShowReasonDropdown(false);
                      }}
                    >
                      <Text style={styles.dropdownItemText}>{reason}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            {/* Other Reason Text */}
            {selectedCancelReason === 'Other' && (
              <TextInput
                value={cancellationReason}
                onChangeText={setCancellationReason}
                placeholder="Enter your reason (optional)"
                placeholderTextColor={theme.colors.text.tertiary}
                multiline
                style={styles.textArea}
                textAlignVertical="top"
              />
            )}

            {/* Buttons */}
            <View style={styles.modalButtons}>
              <TouchableOpacity
                onPress={() => {
                  setShowCancelModal(false);
                  setSelectedCancelReason('');
                  setCancellationReason('');
                  setShowReasonDropdown(false);
                }}
                style={styles.modalCancelButton}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={submitCancellation}
                style={styles.modalSubmitButton}
              >
                <Text style={styles.modalSubmitText}>Submit</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Reschedule Modal */}
      <RescheduleModal
        visible={showRescheduleModal}
        onClose={() => setShowRescheduleModal(false)}
        appointment={selectedAppointment ? {
          id: selectedAppointment.id,
          day: selectedAppointment.date,
          time: selectedAppointment.time,
          therapist: selectedAppointment.physiotherapistName
        } : null}
        onRescheduleConfirm={handleRescheduleConfirm}
        availablePhysios={availablePhysios}
        subscriptionEndDate={subscriptionEndDate}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    backgroundColor: theme.colors.card,
    padding: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.divider,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  backButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.borderRadius.lg,
    backgroundColor: 'transparent',
  },
  headerTitle: {
    fontSize: theme.typography.fontSizes.xl,
    fontWeight: theme.typography.fontWeights.bold,
    color: theme.colors.text.primary,
  },
  tabsContainer: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  tabButton: {
    flex: 1,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.sm,
    alignItems: 'center',
  },
  activeTabButton: {
    backgroundColor: theme.colors.primary,
  },
  inactiveTabButton: {
    backgroundColor: theme.colors.divider, // bg-gray-100
  },
  tabText: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: theme.typography.fontWeights.medium,
  },
  activeTabText: {
    color: theme.colors.text.white,
  },
  inactiveTabText: {
    color: theme.colors.text.secondary,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: theme.spacing.lg,
    paddingBottom: 96,
  },
  listContainer: {
    gap: theme.spacing.md,
  },
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.divider,
  },
  cardHeader: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: theme.borderRadius.xl, // 28
    backgroundColor: theme.colors.primary, // gradient fallback
    alignItems: 'center',
    justifyContent: 'center',
  },
  grayAvatar: {
    backgroundColor: theme.colors.text.tertiary,
  },
  avatarText: {
    color: theme.colors.text.white,
    fontWeight: theme.typography.fontWeights.semibold,
    fontSize: theme.typography.fontSizes.xl,
  },
  cardInfo: {
    flex: 1,
  },
  doctorName: {
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  appointmentType: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing.sm,
  },
  dateTimeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.lg,
  },
  iconText: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dateTimeText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.secondary,
  },
  cancellationStatusText: {
    marginTop: 4,
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.text.secondary,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    backgroundColor: theme.colors.successLight, // bg-green-50
    borderRadius: 6,
    height: 24,
  },
  statusText: {
    fontSize: 11,
    color: theme.colors.successDark, // text-green-600
    fontWeight: theme.typography.fontWeights.medium,
  },
  cancelButton: {
    marginTop: theme.spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.primary,
    borderRadius: 10,
    backgroundColor: 'transparent',
  },
  cancelButtonText: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.primary,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyIcon: {
    marginBottom: theme.spacing.md,
  },
  emptyText: {
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing.lg,
  },
  bookButton: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.xxl,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
  },
  bookButtonText: {
    color: theme.colors.text.white,
    fontWeight: theme.typography.fontWeights.medium,
  },
  feedbackButton: {
    marginTop: theme.spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.primary,
    borderRadius: 10,
    backgroundColor: 'transparent',
  },
  feedbackButtonText: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.primary,
  },
  feedbackSubmitted: {
    marginTop: theme.spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  feedbackSubmittedText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.success,
  },
  floatingButtonContainer: {
    position: 'absolute',
    bottom: 24,
    left: 16,
    right: 16,
  },
  floatingBookButton: {
    backgroundColor: theme.colors.primary,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
  },
  floatingBookButtonText: {
    color: theme.colors.text.white,
    fontWeight: theme.typography.fontWeights.medium,
    fontSize: theme.typography.fontSizes.lg,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.lg,
  },
  modalContent: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.xl,
    width: '100%',
    maxWidth: 350,
  },
  modalTitle: {
    fontSize: theme.typography.fontSizes.xl,
    fontWeight: theme.typography.fontWeights.bold,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.lg,
  },
  modalSubtitle: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing.lg,
  },
  starContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.lg,
  },
  starButton: {
    padding: 4,
  },
  textArea: {
    width: '100%',
    height: 96,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.lg,
    backgroundColor: theme.colors.card,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  modalCancelButton: {
    flex: 1,
    paddingVertical: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  modalCancelText: {
    color: theme.colors.text.secondary,
    fontWeight: theme.typography.fontWeights.medium,
  },
  modalSubmitButton: {
    flex: 1,
    paddingVertical: theme.spacing.sm,
    backgroundColor: theme.colors.primary,
    borderRadius: 10,
    alignItems: 'center',
  },
  modalSubmitText: {
    color: theme.colors.text.white,
    fontWeight: theme.typography.fontWeights.medium,
  },
  inputGroup: {
    marginBottom: theme.spacing.lg,
    zIndex: 10, // Ensure dropdown appears on top
  },
  label: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing.sm,
  },
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.card,
  },
  dropdownButtonText: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.text.primary,
  },
  placeholderText: {
    color: theme.colors.text.tertiary,
  },
  dropdownList: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    marginTop: 4,
    maxHeight: 200,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    zIndex: 20,
  },
  dropdownItem: {
    padding: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.divider,
  },
  dropdownItemText: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.text.primary,
  },
});
