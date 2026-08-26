import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Modal, Alert, TextInput } from 'react-native';
import { ArrowLeft, Clock, Plus, X, Lock } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface PhysioAvailabilityScreenProps {
  onBack: () => void;
}

interface TimeSlot {
  id: string;
  day: string;
  startTime: string;
  endTime: string;
  isBooked: boolean;
}

const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function PhysioAvailabilityScreen({ onBack }: PhysioAvailabilityScreenProps) {
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([
    { id: '1', day: 'Monday', startTime: '09:00', endTime: '12:00', isBooked: false },
    { id: '2', day: 'Monday', startTime: '14:00', endTime: '17:00', isBooked: true },
    { id: '3', day: 'Tuesday', startTime: '09:00', endTime: '12:00', isBooked: false },
    { id: '4', day: 'Tuesday', startTime: '14:00', endTime: '17:00', isBooked: false },
    { id: '5', day: 'Wednesday', startTime: '09:00', endTime: '12:00', isBooked: true },
    { id: '6', day: 'Wednesday', startTime: '14:00', endTime: '17:00', isBooked: false },
    { id: '7', day: 'Thursday', startTime: '09:00', endTime: '12:00', isBooked: false },
    { id: '8', day: 'Thursday', startTime: '14:00', endTime: '17:00', isBooked: false },
    { id: '9', day: 'Friday', startTime: '09:00', endTime: '12:00', isBooked: false },
    { id: '10', day: 'Friday', startTime: '14:00', endTime: '17:00', isBooked: true },
  ]);

  const [showAddSlot, setShowAddSlot] = useState(false);
  const [selectedDay, setSelectedDay] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');

  const handleAddSlot = () => {
    if (!selectedDay || !startTime || !endTime) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (startTime >= endTime) {
      Alert.alert('Error', 'End time must be after start time');
      return;
    }

    const newSlot: TimeSlot = {
      id: Date.now().toString(),
      day: selectedDay,
      startTime,
      endTime,
      isBooked: false
    };

    setAvailableSlots([...availableSlots, newSlot]);
    setShowAddSlot(false);
    setSelectedDay('');
    setStartTime('');
    setEndTime('');
  };

  const handleDeleteSlot = (id: string) => {
    const slot = availableSlots.find(s => s.id === id);
    if (slot?.isBooked) {
      Alert.alert('Error', 'Cannot delete booked time slots');
      return;
    }
    setAvailableSlots(availableSlots.filter(s => s.id !== id));
  };

  const getSlotsByDay = (day: string) => {
    return availableSlots.filter(slot => slot.day === day);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={onBack}
          style={styles.backButton}
        >
          <ArrowLeft size={20} color="#10b981" />
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <View>
            <View style={styles.titleRow}>
              <Clock size={18} color="#10b981" />
              <Text style={styles.headerTitle}>Availability Management</Text>
            </View>
            <Text style={styles.headerSubtitle}>Set your available time slots</Text>
          </View>
          <TouchableOpacity
            onPress={() => setShowAddSlot(true)}
            style={styles.addButton}
          >
            <Plus size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Main Content */}
      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        {/* Info Card */}
        <View style={styles.infoCard}>
          <View style={styles.infoContent}>
            <Lock size={16} color="#2563EB" style={styles.infoIcon} />
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoTitle}>Important Rules</Text>
              <Text style={styles.infoText}>• Booked slots are locked and cannot be edited or deleted</Text>
              <Text style={styles.infoText}>• Booked slots are hidden from other users</Text>
              <Text style={styles.infoText}>• Set your availability to prevent double booking</Text>
            </View>
          </View>
        </View>

        {/* Weekly Schedule */}
        {daysOfWeek.map((day) => {
          const slots = getSlotsByDay(day);
          return (
            <View key={day} style={styles.dayCard}>
              <Text style={styles.dayTitle}>{day}</Text>
              {slots.length === 0 ? (
                <Text style={styles.emptyText}>No availability set</Text>
              ) : (
                <View style={styles.slotsContainer}>
                  {slots.map((slot) => (
                    <View
                      key={slot.id}
                      style={[
                        styles.slotItem,
                        slot.isBooked ? styles.slotBooked : styles.slotAvailable
                      ]}
                    >
                      <View style={styles.slotInfo}>
                        <Clock size={16} color={slot.isBooked ? '#6B7280' : '#16A34A'} />
                        <View>
                          <Text style={styles.slotTime}>
                            {slot.startTime} - {slot.endTime}
                          </Text>
                          {slot.isBooked && (
                            <View style={styles.bookedBadge}>
                              <Lock size={10} color="#4B5563" />
                              <Text style={styles.bookedText}>Booked - Cannot be modified</Text>
                            </View>
                          )}
                        </View>
                      </View>
                      {!slot.isBooked ? (
                        <TouchableOpacity
                          onPress={() => handleDeleteSlot(slot.id)}
                          style={styles.deleteButton}
                        >
                          <X size={16} color="#EF4444" />
                        </TouchableOpacity>
                      ) : (
                        <Lock size={16} color="#9CA3AF" />
                      )}
                    </View>
                  ))}
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>

      {/* Add Slot Modal */}
      <Modal
        visible={showAddSlot}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowAddSlot(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Time Slot</Text>
              <TouchableOpacity
                onPress={() => setShowAddSlot(false)}
                style={styles.closeButton}
              >
                <X size={20} color="#9CA3AF" />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Day</Text>
                <View style={styles.daySelector}>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {daysOfWeek.map(day => (
                      <TouchableOpacity
                        key={day}
                        style={[
                          styles.dayOption,
                          selectedDay === day && styles.dayOptionSelected
                        ]}
                        onPress={() => setSelectedDay(day)}
                      >
                        <Text style={[
                          styles.dayOptionText,
                          selectedDay === day && styles.dayOptionTextSelected
                        ]}>{day}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              </View>

              <View style={styles.timeInputs}>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Start Time (HH:MM)</Text>
                  <TextInput
                    style={styles.input}
                    value={startTime}
                    onChangeText={setStartTime}
                    placeholder="09:00"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>End Time (HH:MM)</Text>
                  <TextInput
                    style={styles.input}
                    value={endTime}
                    onChangeText={setEndTime}
                    placeholder="17:00"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
              </View>

              <TouchableOpacity
                onPress={handleAddSlot}
                style={styles.modalAddButton}
              >
                <Text style={styles.modalAddButtonText}>Add Slot</Text>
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
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  backButtonText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#10b981',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0F172A',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 4,
  },
  addButton: {
    backgroundColor: '#16A34A',
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 96,
    gap: 16,
  },
  infoCard: {
    backgroundColor: '#EFF6FF', // blue-50
    borderWidth: 1,
    borderColor: '#BFDBFE', // blue-200
    borderRadius: 16,
    padding: 16,
  },
  infoContent: {
    flexDirection: 'row',
    gap: 8,
  },
  infoIcon: {
    marginTop: 2,
  },
  infoTextContainer: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 13,
    fontWeight: '500',
    color: '#1E3A8A', // blue-900
    marginBottom: 4,
  },
  infoText: {
    fontSize: 12,
    color: '#1E40AF', // blue-800
    marginBottom: 2,
  },
  dayCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  dayTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 13,
    color: '#94A3B8',
    textAlign: 'center',
    paddingVertical: 12,
  },
  slotsContainer: {
    gap: 8,
  },
  slotItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  slotAvailable: {
    backgroundColor: '#F0FDF4', // green-50
    borderColor: '#BBF7D0', // green-200
  },
  slotBooked: {
    backgroundColor: '#F3F4F6', // gray-100
    borderColor: '#E5E7EB', // gray-200
  },
  slotInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  slotTime: {
    fontSize: 14,
    fontWeight: '500',
    color: '#0F172A',
  },
  bookedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  bookedText: {
    fontSize: 11,
    color: '#4B5563',
  },
  deleteButton: {
    padding: 6,
    backgroundColor: '#FEF2F2',
    borderRadius: 4,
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
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0F172A',
  },
  closeButton: {
    padding: 4,
  },
  modalBody: {
    gap: 16,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
  },
  daySelector: {
    flexDirection: 'row',
  },
  dayOption: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    marginRight: 8,
  },
  dayOptionSelected: {
    backgroundColor: '#16A34A',
  },
  dayOptionText: {
    fontSize: 13,
    color: '#64748B',
  },
  dayOptionTextSelected: {
    color: '#FFFFFF',
    fontWeight: '500',
  },
  timeInputs: {
    flexDirection: 'row',
    gap: 16,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#0F172A',
  },
  modalAddButton: {
    backgroundColor: '#16A34A',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  modalAddButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
});
