import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, SafeAreaView, Alert, Switch, Image, Modal, TextInput, ActivityIndicator } from 'react-native';
import { ChevronRight, ChevronLeft, User, Bell, Globe, Lock, Shield, FileText, LogOut, HelpCircle, Download } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { theme } from '../theme';
import { USER_NAME_KEY, API_URL } from '../config/api';
import { auth } from '../config/firebase';
import { sendPasswordResetEmail } from 'firebase/auth';

interface SettingsScreenProps {
  onBack: () => void;
  onNavigate?: (screen: string, params?: any) => void;
  onLogout?: () => void;
  onSubmitSupportQuery?: (subject: string, message: string) => void;
}

export default function SettingsScreen({ onBack, onNavigate, onLogout }: SettingsScreenProps) {
  const [userName, setUserName] = useState('User');
  const [userEmail, setUserEmail] = useState('patient@example.com');
  const [userAge, setUserAge] = useState('');
  const [userHeight, setUserHeight] = useState('');
  const [userWeight, setUserWeight] = useState('');
  
  // Settings State
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [sound, setSound] = useState(true);

  // Edit Profile State
  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [tempName, setTempName] = useState('');
  const [tempAge, setTempAge] = useState('');
  const [tempHeight, setTempHeight] = useState('');
  const [tempWeight, setTempWeight] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  // Support Query State
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [supportSubject, setSupportSubject] = useState('');
  const [supportMessage, setSupportMessage] = useState('');
  const [isSubmittingSupport, setIsSubmittingSupport] = useState(false);

  useEffect(() => {
    loadUserData();
    loadSettings();
  }, []);

  const loadUserData = async () => {
    try {
      // First load from local storage for instant feedback
      const name = await AsyncStorage.getItem(USER_NAME_KEY);
      if (name) setUserName(name);

      // Fetch full profile from backend
      const token = await AsyncStorage.getItem('authToken');
      if (token) {
        const response = await fetch(`${API_URL}/auth/profile`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await response.json();
        if (response.ok) {
          setUserName(data.name || name || 'User');
          setUserEmail(data.email || 'patient@example.com');
          setUserAge(data.age ? data.age.toString() : '');
          setUserHeight(data.height || '');
          setUserWeight(data.weight || '');
        }
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const loadSettings = async () => {
    try {
      const notif = await AsyncStorage.getItem('settings_notifications');
      
      if (notif !== null) setNotifications(JSON.parse(notif));
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const toggleNotifications = async (value: boolean) => {
    setNotifications(value);
    await AsyncStorage.setItem('settings_notifications', JSON.stringify(value));
  };

  const handleEditProfile = () => {
    setTempName(userName);
    setTempAge(userAge);
    setTempHeight(userHeight);
    setTempWeight(userWeight);
    setShowEditProfileModal(true);
  };

  const saveProfile = async () => {
    if (!tempName.trim()) {
      Alert.alert('Error', 'Name is required');
      return;
    }

    setIsUpdating(true);
    try {
      const token = await AsyncStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: tempName,
          age: tempAge,
          height: tempHeight,
          weight: tempWeight
        })
      });

      const data = await response.json();

      if (response.ok) {
        setUserName(data.name);
        setUserAge(data.age ? data.age.toString() : '');
        setUserHeight(data.height || '');
        setUserWeight(data.weight || '');
        
        await AsyncStorage.setItem(USER_NAME_KEY, data.name);
        
        setShowEditProfileModal(false);
        Alert.alert('Success', 'Profile updated successfully');
      } else {
        throw new Error(data.message || 'Failed to update profile');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to update profile');
    } finally {
      setIsUpdating(false);
    }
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

  const handleLanguageChange = () => {
    Alert.alert(
      'Select Language',
      'Choose your preferred language',
      [
        { text: 'English', onPress: () => {} },
        { text: 'Roman Urdu', onPress: () => {} },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const handlePrivacyPolicy = () => {
    if (onNavigate) {
      onNavigate('PrivacyControl');
    } else {
      Alert.alert('Privacy Policy', 'Your data is safe with us. We use end-to-end encryption.');
    }
  };

  const handleTerms = () => {
    Alert.alert('Terms of Service', 'By using this app, you agree to our terms and conditions regarding data usage and health advice liability.');
  };

  const handleSupport = () => {
    setShowSupportModal(true);
  };

  const submitSupportQuery = async () => {
    if (!supportSubject.trim() || !supportMessage.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setIsSubmittingSupport(true);
    try {
      const token = await AsyncStorage.getItem('authToken');
      const email = auth.currentUser?.email || 'patient@example.com';
      
      const response = await fetch(`${API_URL}/support`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          subject: supportSubject,
          message: supportMessage,
          userName: userName,
          userEmail: email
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
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <ChevronLeft size={24} color={theme.colors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Settings</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
          
          {/* Profile Section */}
          <View style={styles.profileRow}>
            <View style={styles.avatarContainer}>
              <User size={32} color={theme.colors.text.white} />
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{userName}</Text>
              <Text style={styles.profileEmail}>{userEmail}</Text>
              <TouchableOpacity onPress={handleEditProfile}>
                <Text style={styles.editText}>Edit Profile</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Stats Section */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{userHeight || '-'}</Text>
              <Text style={styles.statLabel}>Height</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{userWeight || '-'}</Text>
              <Text style={styles.statLabel}>Weight</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{userAge || '-'}</Text>
              <Text style={styles.statLabel}>Age</Text>
            </View>
          </View>

          {/* General Settings */}
          <Text style={styles.sectionHeader}>App Settings</Text>
          <View style={styles.card}>
            <View style={styles.settingRow}>
              <View style={styles.settingLabelRow}>
                <Bell size={20} color={theme.colors.text.primary} />
                <Text style={styles.settingLabel}>Notifications</Text>
              </View>
              <Switch 
                value={notifications} 
                onValueChange={setNotifications}
                trackColor={{ false: '#767577', true: theme.colors.primary }}
              />
            </View>
            <View style={[styles.settingRow, { borderBottomWidth: 0 }]}>
              <View style={styles.settingLabelRow}>
                <Globe size={20} color={theme.colors.text.primary} />
                <Text style={styles.settingLabel}>Language</Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={{ color: theme.colors.text.secondary, marginRight: 8 }}>English</Text>
                <ChevronRight size={16} color={theme.colors.text.secondary} />
              </View>
            </View>
          </View>

          {/* Account Actions */}
          <Text style={styles.sectionHeader}>Account</Text>
          <View style={styles.card}>
            <TouchableOpacity style={styles.actionRow} onPress={() => onNavigate && onNavigate('ExportReport')}>
              <Download size={20} color={theme.colors.text.primary} />
              <Text style={styles.actionLabel}>Export Health Data</Text>
              <ChevronRight size={16} color={theme.colors.text.secondary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionRow} onPress={handleChangePassword}>
              <Lock size={20} color={theme.colors.text.primary} />
              <Text style={styles.actionLabel}>Change Password</Text>
              <ChevronRight size={16} color={theme.colors.text.secondary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionRow}>
              <Shield size={20} color={theme.colors.text.primary} />
              <Text style={styles.actionLabel}>Privacy Policy</Text>
              <ChevronRight size={16} color={theme.colors.text.secondary} />
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionRow, { borderBottomWidth: 0 }]}>
              <FileText size={20} color={theme.colors.text.primary} />
              <Text style={styles.actionLabel}>Terms of Service</Text>
              <ChevronRight size={16} color={theme.colors.text.secondary} />
            </TouchableOpacity>
          </View>

          {/* Support & Logout */}
          <TouchableOpacity style={styles.supportButton} onPress={handleSupport}>
            <HelpCircle size={20} color={theme.colors.text.white} />
            <Text style={styles.supportButtonText}>Help & Support</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.logoutButton} onPress={onLogout}>
            <LogOut size={20} color={theme.colors.danger} />
            <Text style={styles.logoutText}>Log Out</Text>
          </TouchableOpacity>

          <View style={{ height: 40 }} />
        </ScrollView>

        <Modal
          visible={showEditProfileModal}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setShowEditProfileModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Edit Profile</Text>
              
              <Text style={styles.inputLabel}>Name</Text>
              <TextInput
                style={styles.input}
                value={tempName}
                onChangeText={setTempName}
                placeholder="Full Name"
                placeholderTextColor={theme.colors.text.secondary}
              />

              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputLabel}>Age</Text>
                  <TextInput
                    style={styles.input}
                    value={tempAge}
                    onChangeText={setTempAge}
                    placeholder="25"
                    keyboardType="numeric"
                    placeholderTextColor={theme.colors.text.secondary}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputLabel}>Height</Text>
                  <TextInput
                    style={styles.input}
                    value={tempHeight}
                    onChangeText={setTempHeight}
                    placeholder="e.g. 5'10"
                    placeholderTextColor={theme.colors.text.secondary}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputLabel}>Weight</Text>
                  <TextInput
                    style={styles.input}
                    value={tempWeight}
                    onChangeText={setTempWeight}
                    placeholder="e.g. 70kg"
                    placeholderTextColor={theme.colors.text.secondary}
                  />
                </View>
              </View>

              <View style={styles.modalButtons}>
                <TouchableOpacity 
                  style={styles.cancelButton} 
                  onPress={() => setShowEditProfileModal(false)}
                  disabled={isUpdating}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.saveButton} 
                  onPress={saveProfile}
                  disabled={isUpdating}
                >
                  {isUpdating ? (
                    <ActivityIndicator color={theme.colors.text.white} size="small" />
                  ) : (
                    <Text style={styles.saveButtonText}>Save</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        <Modal
          visible={showSupportModal}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setShowSupportModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Help & Support</Text>
              
              <Text style={styles.inputLabel}>Subject</Text>
              <TextInput
                style={styles.input}
                value={supportSubject}
                onChangeText={setSupportSubject}
                placeholder="e.g. App Issue, Question"
                placeholderTextColor={theme.colors.text.secondary}
              />
              
              <Text style={styles.inputLabel}>Message</Text>
              <TextInput
                style={[styles.input, { height: 100, textAlignVertical: 'top' }]}
                value={supportMessage}
                onChangeText={setSupportMessage}
                placeholder="Describe your issue..."
                placeholderTextColor={theme.colors.text.secondary}
                multiline
              />

              <View style={styles.modalButtons}>
                <TouchableOpacity 
                  style={styles.cancelButton} 
                  onPress={() => setShowSupportModal(false)}
                  disabled={isSubmittingSupport}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.saveButton} 
                  onPress={submitSupportQuery}
                  disabled={isSubmittingSupport}
                >
                  {isSubmittingSupport ? (
                    <ActivityIndicator color={theme.colors.text.white} size="small" />
                  ) : (
                    <Text style={styles.saveButtonText}>Submit</Text>
                  )}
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
    backgroundColor: theme.colors.background,
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    backgroundColor: theme.colors.card,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.divider,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.text.primary,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: theme.spacing.lg,
  },
  sectionHeader: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.md,
    marginTop: theme.spacing.md,
  },
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
    ...theme.shadows.sm,
    borderWidth: 1,
    borderColor: theme.colors.divider,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  avatarContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.md,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: theme.typography.fontWeights.bold,
    color: theme.colors.text.primary,
  },
  profileEmail: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.secondary,
  },
  editText: {
    color: theme.colors.primary,
    fontWeight: theme.typography.fontWeights.semibold,
    marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: theme.colors.divider,
    paddingTop: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: theme.typography.fontWeights.bold,
    color: theme.colors.text.primary,
  },
  statLabel: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.divider,
  },
  settingLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  settingLabel: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.text.primary,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.divider,
    justifyContent: 'space-between',
  },
  actionLabel: {
    flex: 1,
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.text.primary,
    marginLeft: theme.spacing.md,
  },
  supportButton: {
    backgroundColor: theme.colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.lg,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  supportButtonText: {
    color: theme.colors.text.white,
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: theme.typography.fontWeights.semibold,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  logoutText: {
    color: theme.colors.danger,
    fontSize: theme.typography.fontSizes.md,
    fontWeight: theme.typography.fontWeights.semibold,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.lg,
  },
  modalContent: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.xl,
    width: '100%',
    maxWidth: 400,
    ...theme.shadows.md,
  },
  modalTitle: {
    fontSize: theme.typography.fontSizes.xl,
    fontWeight: theme.typography.fontWeights.bold,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.lg,
    textAlign: 'center',
  },
  inputLabel: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing.xs,
    marginLeft: 4,
  },
  input: {
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.divider,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.xl,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.divider,
    alignItems: 'center',
  },
  saveButton: {
    flex: 1,
    backgroundColor: theme.colors.primary,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: theme.colors.text.primary,
    fontWeight: theme.typography.fontWeights.semibold,
    fontSize: theme.typography.fontSizes.md,
  },
  saveButtonText: {
    color: theme.colors.text.white,
    fontWeight: theme.typography.fontWeights.semibold,
    fontSize: theme.typography.fontSizes.md,
  },
});
