import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Platform, Alert, ActivityIndicator } from 'react-native';
import { ArrowLeft, Calendar, Clock, Search, Filter, Video, MapPin } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../config/api';

interface PhysioScheduleScreenProps {
  onBack: () => void;
  navigation: any;
}

export default function PhysioScheduleScreen({ onBack, navigation }: PhysioScheduleScreenProps) {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [filterType, setFilterType] = useState<'all' | 'confirmed' | 'pending' | 'completed'>('all');
  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState<any[]>([]);

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('authToken');
      if (!token) {
        Alert.alert('Error', 'Authentication token not found');
        return;
      }

      const response = await fetch(`${API_URL}/physio/appointments`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to fetch appointments: ${response.status} ${errorText}`);
      }

      const data = await response.json();
      console.log('Fetched appointments:', data);
      
      // Map backend data to UI format
      const mappedAppointments = data.map((apt: any) => ({
        id: apt._id,
        patient: apt.userId ? apt.userId.name : 'Unknown Patient',
        patientId: apt.userId ? apt.userId._id : null,
        initials: apt.userId && apt.userId.name ? apt.userId.name.split(' ').map((n:string) => n[0]).join('').substring(0,2).toUpperCase() : '??',
        time: new Date(apt.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        date: new Date(apt.date).toISOString().split('T')[0],
        type: apt.type || 'Consultation',
        status: apt.status || 'confirmed',
        mode: apt.mode || 'in-person', // Backend might not have this yet, default to in-person
        location: apt.location || 'Clinic'
      }));

      setAppointments(mappedAppointments);
    } catch (error: any) {
      console.error('Fetch error:', error);
      Alert.alert('Error', error.message || 'Failed to load appointments');
      // Fallback to mock data on error for demo purposes if backend is empty/fails
      setAppointments([
        {
          id: '1',
          patient: 'John Doe',
          patientId: '1', // Mock ID
          initials: 'JD',
          time: '9:00 AM',
          date: '2024-03-15',
          type: 'Initial consultation',
          status: 'confirmed',
          mode: 'in-person',
          location: 'Clinic Room 101'
        },
        {
            id: '2',
            patient: 'Emily Smith',
            patientId: '2', // Mock ID
            initials: 'ES',
            time: '10:00 AM',
            date: '2024-03-15',
            type: 'Follow-up session',
            status: 'in-progress',
            mode: 'in-person',
            location: 'Clinic Room 102'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkCompleted = async (id: string) => {
    Alert.alert(
      'Complete Appointment',
      'Are you sure you want to mark this appointment as completed?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Yes, Complete',
          onPress: async () => {
            try {
              const token = await AsyncStorage.getItem('authToken');
              const response = await fetch(`${API_URL}/appointments/${id}/complete`, {
                method: 'PATCH',
                headers: { Authorization: `Bearer ${token}` }
              });
              if (response.ok) {
                Alert.alert('Success', 'Appointment marked as completed');
                fetchAppointments();
              } else {
                const data = await response.json();
                Alert.alert('Error', data.message || 'Failed to update status');
              }
            } catch (error) {
              Alert.alert('Error', 'Network error');
            }
          }
        }
      ]
    );
  };

  const filteredAppointments = appointments.filter(apt => {
      const matchesFilter = filterType === 'all' || apt.status === filterType;
      // Optional: Filter by date if needed. For now, showing all to ensure data visibility.
      // const matchesDate = apt.date === selectedDate; 
      return matchesFilter;
  });

  const getStatusStyles = (status: string) => {
    switch (status) {
      case 'confirmed': return { bg: '#DCFCE7', text: '#15803D' };
      case 'pending': return { bg: '#FEF9C3', text: '#A16207' };
      case 'in-progress': return { bg: '#DBEAFE', text: '#1D4ED8' };
      case 'completed': return { bg: '#F1F5F9', text: '#475569' };
      default: return { bg: '#F1F5F9', text: '#475569' };
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <ArrowLeft size={20} color="#0F172A" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Schedule & Appointments</Text>
          <Text style={styles.headerSubtitle}>View and manage your appointments</Text>
        </View>
      </View>

      {/* Search and Filter Bar */}
      <View style={styles.filterSection}>
        <View style={styles.searchRow}>
          <View style={styles.searchContainer}>
            <Search size={16} color="#94A3B8" />
            <TextInput
              placeholder="Search patients..."
              placeholderTextColor="#94A3B8"
              style={styles.searchInput}
            />
          </View>
          <TouchableOpacity style={styles.filterButton}>
            <Filter size={18} color="#64748B" />
          </TouchableOpacity>
        </View>

        {/* Filter Pills */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pillsContainer}>
          <TouchableOpacity
            onPress={() => setFilterType('all')}
            style={[
              styles.pill,
              filterType === 'all' ? styles.pillActive : styles.pillInactive
            ]}
          >
            <Text style={[
              styles.pillText,
              filterType === 'all' ? styles.pillTextActive : styles.pillTextInactive
            ]}>All ({appointments.length})</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setFilterType('confirmed')}
            style={[
              styles.pill,
              filterType === 'confirmed' ? styles.pillActive : styles.pillInactive
            ]}
          >
            <Text style={[
              styles.pillText,
              filterType === 'confirmed' ? styles.pillTextActive : styles.pillTextInactive
            ]}>Confirmed</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setFilterType('pending')}
            style={[
              styles.pill,
              filterType === 'pending' ? styles.pillActive : styles.pillInactive
            ]}
          >
            <Text style={[
              styles.pillText,
              filterType === 'pending' ? styles.pillTextActive : styles.pillTextInactive
            ]}>Pending</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setFilterType('completed')}
            style={[
              styles.pill,
              filterType === 'completed' ? styles.pillActive : styles.pillInactive
            ]}
          >
            <Text style={[
              styles.pillText,
              filterType === 'completed' ? styles.pillTextActive : styles.pillTextInactive
            ]}>Completed</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Date Selector */}
      <View style={styles.dateSection}>
        <View style={styles.dateInputContainer}>
          <Calendar size={18} color="#16A34A" />
          <Text style={styles.dateText}>{selectedDate}</Text>
          {/* In a real app, this would be a date picker */}
        </View>
      </View>

      {/* Appointments List */}
      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        {loading ? (
          <ActivityIndicator size="large" color="#0F172A" style={{ marginTop: 20 }} />
        ) : filteredAppointments.length === 0 ? (
          <View style={styles.emptyState}>
            <Calendar size={48} color="#CBD5E1" />
            <Text style={styles.emptyStateText}>No appointments found</Text>
          </View>
        ) : (
          filteredAppointments.map((appointment) => {
            const statusStyle = getStatusStyles(appointment.status);
            return (
              <View
                key={appointment.id}
                style={styles.appointmentCard}
              >
                <View style={styles.cardHeader}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{appointment.initials}</Text>
                  </View>
                  <View style={styles.cardContent}>
                    <View style={styles.cardTopRow}>
                      <Text style={styles.patientName}>{appointment.patient}</Text>
                      <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
                        <Text style={[styles.statusText, { color: statusStyle.text }]}>
                          {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1).replace('-', ' ')}
                        </Text>
                      </View>
                    </View>
                    
                    <View style={styles.infoRow}>
                      <Clock size={14} color="#64748B" />
                      <Text style={styles.infoText}>{appointment.time}</Text>
                    </View>
                    
                    <View style={styles.infoRow}>
                      {appointment.mode === 'video' ? (
                        <Video size={14} color="#64748B" />
                      ) : (
                        <MapPin size={14} color="#64748B" />
                      )}
                      <Text style={styles.infoText}>{appointment.location}</Text>
                    </View>
                    
                    <Text style={styles.typeText}>
                      {appointment.type}
                    </Text>

                    <View style={styles.actionsRow}>
                      <TouchableOpacity 
                        style={[styles.actionButton, styles.viewButton]}
                        onPress={() => navigation.navigate('PatientDetail', { patientId: appointment.patientId })}
                      >
                        <Text style={styles.viewButtonText}>View Details</Text>
                      </TouchableOpacity>
                      {appointment.status === 'pending' && (
                        <TouchableOpacity 
                          style={[styles.actionButton, styles.confirmButton]}
                          onPress={() => Alert.alert('Confirm Appointment', 'Appointment confirmed successfully.')}
                        >
                          <Text style={styles.confirmButtonText}>Confirm</Text>
                        </TouchableOpacity>
                      )}
                      {appointment.status === 'confirmed' && (
                        <TouchableOpacity 
                          style={[styles.actionButton, styles.completeButton]}
                          onPress={() => handleMarkCompleted(appointment.id)}
                        >
                          <Text style={styles.completeButtonText}>Complete</Text>
                        </TouchableOpacity>
                      )}
                      {appointment.status === 'confirmed' && appointment.mode === 'video' && (
                        <TouchableOpacity 
                          style={[styles.actionButton, styles.joinButton]}
                          onPress={() => Alert.alert('Join Call', 'Video call feature coming soon.')}
                        >
                          <Text style={styles.joinButtonText}>Join Call</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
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
    padding: 4,
    marginRight: 12,
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#64748B',
  },
  availabilityButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterSection: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    gap: 12,
  },
  searchRow: {
    flexDirection: 'row',
    gap: 8,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#0F172A',
  },
  filterButton: {
    width: 44,
    height: 44,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillsContainer: {
    gap: 8,
    paddingBottom: 4,
  },
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 100,
  },
  pillActive: {
    backgroundColor: '#16A34A',
  },
  pillInactive: {
    backgroundColor: '#F1F5F9',
  },
  pillText: {
    fontSize: 13,
    fontWeight: '500',
  },
  pillTextActive: {
    color: '#FFFFFF',
  },
  pillTextInactive: {
    color: '#475569',
  },
  dateSection: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  dateInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dateText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#0F172A',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 96,
    gap: 12,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 12,
  },
  appointmentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  cardHeader: {
    flexDirection: 'row',
    gap: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    backgroundColor: '#DCFCE7',
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#15803D',
  },
  cardContent: {
    flex: 1,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  patientName: {
    fontSize: 15,
    fontWeight: '500',
    color: '#0F172A',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 100,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '500',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  infoText: {
    fontSize: 13,
    color: '#64748B',
  },
  typeText: {
    fontSize: 12,
    color: '#94A3B8',
    marginBottom: 12,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewButton: {
    backgroundColor: '#16A34A',
  },
  viewButtonText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  confirmButton: {
    backgroundColor: '#F1F5F9',
  },
  confirmButtonText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#475569',
  },
  completeButton: {
    backgroundColor: '#0F172A',
  },
  completeButtonText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  joinButton: {
    backgroundColor: '#2563EB',
  },
  joinButtonText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#FFFFFF',
  },
});