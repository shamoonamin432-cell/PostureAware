import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  Switch, 
  TextInput,
  Alert,
  Modal,
  SafeAreaView,
  Platform,
  ActivityIndicator,
  KeyboardAvoidingView
} from 'react-native';
import { 
  ChevronLeft, 
  Camera, 
  User, 
  Mail, 
  Phone, 
  Award, 
  Clock, 
  Bell, 
  LogOut, 
  ChevronRight,
  Save,
  X,
  HelpCircle,
  Lock
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../config/api';
import { auth } from '../config/firebase';
import { sendPasswordResetEmail } from 'firebase/auth';

interface PhysioSettingsScreenProps {
  onBack: () => void;
  onLogout: () => void;
}

export default function PhysioSettingsScreen({ onBack, onLogout }: PhysioSettingsScreenProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [showHoursModal, setShowHoursModal] = useState(false);
  
  // Support Query State
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [supportSubject, setSupportSubject] = useState('');
  const [supportMessage, setSupportMessage] = useState('');
  const [isSubmittingSupport, setIsSubmittingSupport] = useState(false);

  // Settings State
  const [notifications, setNotifications] = useState({
    appointments: true,
    messages: true,
    updates: false,
    emailAlerts: true
  });

  // Working Hours State
  const [workingHours, setWorkingHours] = useState([
    { day: 'Monday', start: '09:00', end: '17:00', active: true },
    { day: 'Tuesday', start: '09:00', end: '17:00', active: true },
    { day: 'Wednesday', start: '09:00', end: '17:00', active: true },
    { day: 'Thursday', start: '09:00', end: '17:00', active: true },
    { day: 'Friday', start: '09:00', end: '15:00', active: true },
    { day: 'Saturday', start: '10:00', end: '14:00', active: false },
    { day: 'Sunday', start: 'Closed', end: 'Closed', active: false },
  ]);

  useEffect(() => {
    fetchSchedule();
  }, []);

  const fetchSchedule = async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (!token) return;
      
      const response = await fetch(`${API_URL}/physio/schedule`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data && data.length > 0) {
          setWorkingHours(prev => {
            const newHours = [...prev];
            data.forEach((remoteDay: any) => {
              const index = newHours.findIndex(d => d.day === remoteDay.day);
              if (index !== -1) {
                newHours[index] = { ...newHours[index], ...remoteDay };
              }
            });
            return newHours;
          });
        }
      }
    } catch (error) {
      console.error('Failed to fetch schedule', error);
    }
  };

  const saveSchedule = async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/physio/schedule`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ schedule: workingHours })
      });
      
      if (response.ok) {
        Alert.alert('Success', 'Working hours updated successfully');
        setShowHoursModal(false);
      } else {
        Alert.alert('Error', 'Failed to update working hours');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update working hours');
    }
  };

  const handleSaveProfile = () => {
    setIsEditing(false);
    Alert.alert('Success', 'Settings updated successfully');
  };

  const handleToggleNotification = (key: keyof typeof notifications) => {
    setNotifications(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const toggleDayActive = (index: number) => {
    const newHours = [...workingHours];
    newHours[index].active = !newHours[index].active;
    setWorkingHours(newHours);
  };

  const handleChangePassword = async () => {
    Alert.alert(
      'Change Password',
      'Would you like to receive a password reset email?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Send Email', 
          onPress: async () => {
            try {
              if (auth.currentUser?.email) {
                await sendPasswordResetEmail(auth, auth.currentUser.email);
                Alert.alert('Email Sent', 'Check your inbox for instructions to reset your password.');
              } else {
                Alert.alert('Error', 'No email found for current user.');
              }
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Failed to send reset email.');
            }
          } 
        }
      ]
    );
  };

  const submitSupportQuery = async () => {
    if (!supportSubject.trim() || !supportMessage.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setIsSubmittingSupport(true);
    try {
      const token = await AsyncStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/support`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          subject: supportSubject,
          message: supportMessage,
        })
      });

      const data = await response.json();

      if (response.ok) {
        setShowSupportModal(false);
        setSupportSubject('');
        setSupportMessage('');
        Alert.alert('Success', 'Your query has been sent to the admin.');
      } else {
        throw new Error(data.message || 'Failed to send query');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Something went wrong');
    } finally {
      setIsSubmittingSupport(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <ChevronLeft size={24} color="#1e293b" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <TouchableOpacity 
          onPress={() => isEditing ? handleSaveProfile() : setIsEditing(true)}
          style={styles.editButton}
        >
          {isEditing ? (
            <Save size={20} color="#16a34a" />
          ) : (
            <Text style={styles.editButtonText}>Edit</Text>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Working Hours Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Practice Configuration</Text>
          <TouchableOpacity 
            style={styles.menuItem}
            onPress={() => setShowHoursModal(true)}
          >
            <View style={styles.menuItemLeft}>
              <View style={[styles.iconBox, { backgroundColor: '#DBEAFE' }]}>
                <Clock size={20} color="#2563EB" />
              </View>
              <Text style={styles.menuItemText}>Working Hours</Text>
            </View>
            <ChevronRight size={20} color="#94a3b8" />
          </TouchableOpacity>
        </View>

        {/* Account & Support Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account & Support</Text>
          
          <TouchableOpacity style={styles.menuItem} onPress={handleChangePassword}>
            <View style={styles.menuItemLeft}>
              <View style={[styles.iconBox, { backgroundColor: '#F3E8FF' }]}>
                <Lock size={20} color="#9333EA" />
              </View>
              <Text style={styles.menuItemText}>Change Password</Text>
            </View>
            <ChevronRight size={20} color="#94a3b8" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={() => setShowSupportModal(true)}>
            <View style={styles.menuItemLeft}>
              <View style={[styles.iconBox, { backgroundColor: '#DBEAFE' }]}>
                <HelpCircle size={20} color="#2563EB" />
              </View>
              <Text style={styles.menuItemText}>Help & Support</Text>
            </View>
            <ChevronRight size={20} color="#94a3b8" />
          </TouchableOpacity>
        </View>

        {/* Notifications Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notifications</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>New Appointments</Text>
              <Text style={styles.settingDescription}>Get notified when patients book appointments</Text>
            </View>
            <Switch
              value={notifications.appointments}
              onValueChange={() => handleToggleNotification('appointments')}
              trackColor={{ false: '#e2e8f0', true: '#bbf7d0' }}
              thumbColor={notifications.appointments ? '#16a34a' : '#f1f5f9'}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Patient Messages</Text>
              <Text style={styles.settingDescription}>Receive alerts for new chat messages</Text>
            </View>
            <Switch
              value={notifications.messages}
              onValueChange={() => handleToggleNotification('messages')}
              trackColor={{ false: '#e2e8f0', true: '#bbf7d0' }}
              thumbColor={notifications.messages ? '#16a34a' : '#f1f5f9'}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Email Alerts</Text>
              <Text style={styles.settingDescription}>Receive daily summary via email</Text>
            </View>
            <Switch
              value={notifications.emailAlerts}
              onValueChange={() => handleToggleNotification('emailAlerts')}
              trackColor={{ false: '#e2e8f0', true: '#bbf7d0' }}
              thumbColor={notifications.emailAlerts ? '#16a34a' : '#f1f5f9'}
            />
          </View>
        </View>

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutButton} onPress={onLogout}>
          <LogOut size={20} color="#EF4444" />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={styles.versionText}>App Version 2.4.0</Text>
        </View>
      </ScrollView>

      {/* Support Query Modal */}
      <Modal
        visible={showSupportModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowSupportModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.supportModalContent}>
            <Text style={styles.modalTitle}>Help & Support</Text>
            
            <Text style={styles.inputLabel}>Subject</Text>
            <TextInput
              style={styles.supportInput}
              value={supportSubject}
              onChangeText={setSupportSubject}
              placeholder="e.g. App Issue, Question"
              placeholderTextColor="#94a3b8"
            />
            
            <Text style={styles.inputLabel}>Message</Text>
            <TextInput
              style={[styles.supportInput, { height: 100, textAlignVertical: 'top' }]}
              value={supportMessage}
              onChangeText={setSupportMessage}
              placeholder="Describe your issue..."
              placeholderTextColor="#94a3b8"
              multiline
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={() => setShowSupportModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.supportSaveButton}
                onPress={submitSupportQuery}
                disabled={isSubmittingSupport}
              >
                {isSubmittingSupport ? (
                  <ActivityIndicator color="#ffffff" size="small" />
                ) : (
                  <Text style={styles.saveButtonText}>Submit Query</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Working Hours Modal */}
      <Modal
        visible={showHoursModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={{ flex: 1 }}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Working Hours</Text>
              <TouchableOpacity onPress={() => setShowHoursModal(false)}>
                <X size={24} color="#1e293b" />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalContent}>
              {workingHours.map((schedule, index) => (
                <View key={schedule.day} style={styles.scheduleItem}>
                  <View style={styles.scheduleHeader}>
                    <Text style={styles.dayName}>{schedule.day}</Text>
                    <Switch
                      value={schedule.active}
                      onValueChange={() => toggleDayActive(index)}
                      trackColor={{ false: '#e2e8f0', true: '#bbf7d0' }}
                      thumbColor={schedule.active ? '#16a34a' : '#f1f5f9'}
                    />
                  </View>
                  {schedule.active && (
                    <View style={styles.timeInputs}>
                      <View style={styles.timeInputContainer}>
                        <Text style={styles.timeLabel}>Start</Text>
                        <TextInput
                          style={styles.timeInput}
                          value={schedule.start}
                          placeholder="09:00"
                          onChangeText={(text) => {
                            const newHours = [...workingHours];
                            newHours[index].start = text;
                            setWorkingHours(newHours);
                          }}
                        />
                      </View>
                      <Text style={styles.timeSeparator}>-</Text>
                      <View style={styles.timeInputContainer}>
                        <Text style={styles.timeLabel}>End</Text>
                        <TextInput
                          style={styles.timeInput}
                          value={schedule.end}
                          placeholder="17:00"
                          onChangeText={(text) => {
                            const newHours = [...workingHours];
                            newHours[index].end = text;
                            setWorkingHours(newHours);
                          }}
                        />
                      </View>
                    </View>
                  )}
                </View>
              ))}
            </ScrollView>
            <View style={styles.modalFooter}>
              <TouchableOpacity 
                style={styles.saveButton}
                onPress={saveSchedule}
              >
                <Text style={styles.saveButtonText}>Save Changes</Text>
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>

      {/* Support Query Modal */}
      <Modal
        visible={showSupportModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowSupportModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1 }}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.supportModalContent}>
              <Text style={styles.modalTitle}>Help & Support</Text>
              
              <Text style={styles.inputLabel}>Subject</Text>
              <TextInput
                style={styles.supportInput}
                value={supportSubject}
                onChangeText={setSupportSubject}
                placeholder="e.g. App Issue, Question"
                placeholderTextColor="#94a3b8"
              />
              
              <Text style={styles.inputLabel}>Message</Text>
              <TextInput
                style={[styles.supportInput, { height: 120, textAlignVertical: 'top' }]}
                value={supportMessage}
                onChangeText={setSupportMessage}
                placeholder="Describe your issue..."
                placeholderTextColor="#94a3b8"
                multiline
              />

              <View style={styles.modalButtons}>
                <TouchableOpacity 
                  style={styles.cancelButton}
                  onPress={() => setShowSupportModal(false)}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.supportSaveButton}
                  onPress={submitSupportQuery}
                  disabled={isSubmittingSupport}
                >
                  {isSubmittingSupport ? (
                    <ActivityIndicator color="#ffffff" />
                  ) : (
                    <Text style={styles.saveButtonText}>Submit Query</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  backButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0f172a',
  },
  editButton: {
    padding: 8,
  },
  editButtonText: {
    color: '#16a34a',
    fontWeight: '600',
    fontSize: 16,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 16,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 28,
    fontWeight: '600',
    color: '#ffffff',
  },
  cameraButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#0f172a',
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 4,
  },
  nameInput: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0f172a',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    marginBottom: 4,
    padding: 0,
  },
  licenseText: {
    fontSize: 14,
    color: '#64748b',
  },
  formGroup: {
    gap: 16,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  inputIcon: {
    marginTop: 2,
    marginRight: 12,
  },
  inputWrapper: {
    flex: 1,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    paddingBottom: 12,
  },
  inputLabel: {
    fontSize: 12,
    color: '#94a3b8',
    marginBottom: 4,
  },
  inputValue: {
    fontSize: 16,
    color: '#334155',
  },
  input: {
    fontSize: 16,
    color: '#334155',
    padding: 0,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: 16,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  menuItemText: {
    fontSize: 16,
    color: '#334155',
    fontWeight: '500',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  settingInfo: {
    flex: 1,
    paddingRight: 16,
  },
  settingLabel: {
    fontSize: 16,
    color: '#334155',
    fontWeight: '500',
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 13,
    color: '#94a3b8',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEF2F2',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#EF4444',
    marginLeft: 8,
  },
  footer: {
    alignItems: 'center',
    paddingBottom: 40,
  },
  versionText: {
    fontSize: 13,
    color: '#cbd5e1',
  },
  // Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0f172a',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  scheduleItem: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  scheduleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  dayName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#334155',
  },
  timeInputs: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f8fafc',
    padding: 12,
    borderRadius: 8,
  },
  timeInputContainer: {
    flex: 1,
  },
  timeLabel: {
    fontSize: 12,
    color: '#94a3b8',
    marginBottom: 4,
  },
  timeInput: {
    fontSize: 16,
    color: '#0f172a',
    fontWeight: '500',
    padding: 0,
  },
  timeSeparator: {
    fontSize: 20,
    color: '#cbd5e1',
    marginHorizontal: 16,
  },
  modalFooter: {
    padding: 20,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  saveButton: {
    backgroundColor: '#16a34a',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  supportModalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  supportInput: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#334155',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  cancelButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#64748b',
  },
  supportSaveButton: {
    flex: 1,
    backgroundColor: '#16a34a',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
