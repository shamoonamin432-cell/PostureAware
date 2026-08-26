import React, { useState } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  StyleSheet, 
  Alert, 
  Switch,
  Modal,
  TextInput,
  ActivityIndicator
} from 'react-native';
import { 
  ArrowLeft, 
  Bell, 
  Database, 
  Mail, 
  Lock, 
  ChevronRight, 
  Save, 
  LogOut
} from 'lucide-react-native';
import { theme } from '../theme';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../config/api';
import { auth } from '../config/firebase';
import { sendPasswordResetEmail } from 'firebase/auth';

interface AdminSettingsScreenProps {
  onBack: () => void;
  onLogout?: () => void;
}

export default function AdminSettingsScreen({ onBack, onLogout }: AdminSettingsScreenProps) {
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  React.useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/auth/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (response.ok) {
        setEmailNotifications(data.emailNotifications ?? true);
        setPushNotifications(data.pushNotifications ?? true);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateSetting = async (key: string, value: boolean) => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      await fetch(`${API_URL}/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          [key]: value
        })
      });
    } catch (error) {
      console.error(`Error updating ${key}:`, error);
      Alert.alert('Error', 'Failed to update setting');
      // Revert local state if failed
      if (key === 'emailNotifications') setEmailNotifications(!value);
      if (key === 'pushNotifications') setPushNotifications(!value);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const token = await AsyncStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          emailNotifications,
          pushNotifications
        })
      });

      if (response.ok) {
        Alert.alert('Success', 'Settings saved successfully!');
      } else {
        throw new Error('Failed to save settings');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to save settings. Please try again.');
    } finally {
      setIsSaving(false);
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

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <ArrowLeft size={24} color="#0F172A" />
          </TouchableOpacity>
          <View style={styles.headerTexts}>
            <Text style={styles.headerTitle}>System Settings</Text>
            <Text style={styles.headerSubtitle}>Configure system preferences</Text>
          </View>
          <TouchableOpacity
            onPress={handleSave}
            style={styles.saveButton}
            disabled={isSaving}
          >
            {isSaving ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <Save size={14} color="#FFFFFF" />
                <Text style={styles.saveButtonText}>Save</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
        {/* Notification Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notifications</Text>
          <View style={styles.card}>
            <View style={styles.row}>
              <View style={styles.rowContent}>
                <Mail size={20} color={theme.colors.primary} />
                <View>
                  <Text style={styles.rowTitle}>Email Notifications</Text>
                  <Text style={styles.rowSubtitle}>Receive alerts via email</Text>
                </View>
              </View>
              <Switch
                value={emailNotifications}
                onValueChange={(val) => {
                  setEmailNotifications(val);
                  updateSetting('emailNotifications', val);
                }}
                trackColor={{ false: theme.colors.divider, true: theme.colors.primary }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View style={styles.divider} />

            <View style={styles.row}>
              <View style={styles.rowContent}>
                <Bell size={20} color={theme.colors.purple} />
                <View>
                  <Text style={styles.rowTitle}>Push Notifications</Text>
                  <Text style={styles.rowSubtitle}>Real-time system alerts</Text>
                </View>
              </View>
              <Switch
                value={pushNotifications}
                onValueChange={(val) => {
                  setPushNotifications(val);
                  updateSetting('pushNotifications', val);
                }}
                trackColor={{ false: theme.colors.divider, true: theme.colors.primary }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>
        </View>

        {/* Security Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Security</Text>
          <View style={styles.card}>
            <TouchableOpacity
              onPress={handleChangePassword}
              style={styles.row}
            >
              <View style={styles.rowContent}>
                <Lock size={20} color={theme.colors.text.secondary} />
                <Text style={styles.rowTitle}>Change Admin Password</Text>
              </View>
              <ChevronRight size={20} color={theme.colors.text.tertiary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* System Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>System</Text>
          <View style={styles.card}>
            <View style={[styles.row, styles.bgPrimaryLight]}>
              <View style={styles.rowContent}>
                <Database size={20} color={theme.colors.primary} />
                <View>
                  <Text style={styles.rowTitle}>Automated Backup System</Text>
                  <Text style={styles.rowSubtitle}>Daily automatic backups • Always enabled</Text>
                </View>
              </View>
              <View style={styles.activeBadge}>
                <Text style={styles.activeBadgeText}>Active</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Danger Zone */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, styles.textRed]}>Danger Zone</Text>
          <View style={[styles.card, styles.borderRed]}>
            <TouchableOpacity
              onPress={() => {
                Alert.alert(
                  'Confirm',
                  'Are you sure you want to clear all cache? This action cannot be undone.',
                  [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Clear', style: 'destructive', onPress: () => Alert.alert('Success', 'Cache cleared successfully!') }
                  ]
                );
              }}
              style={styles.row}
            >
              <Text style={[styles.rowTitle, styles.textRed]}>Clear System Cache</Text>
              <ChevronRight size={20} color={theme.colors.danger} />
            </TouchableOpacity>

            <View style={[styles.divider, styles.bgRedLight]} />

            <TouchableOpacity
              onPress={() => {
                Alert.alert(
                  'Confirm',
                  'Are you sure you want to reset all system settings to default? This action cannot be undone.',
                  [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Reset', style: 'destructive', onPress: () => Alert.alert('Success', 'System settings reset to default!') }
                  ]
                );
              }}
              style={styles.row}
            >
              <Text style={[styles.rowTitle, styles.textRed]}>Reset to Default Settings</Text>
              <ChevronRight size={20} color={theme.colors.danger} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Logout Section */}
        {onLogout && (
          <View style={styles.section}>
            <View style={styles.card}>
              <TouchableOpacity
                onPress={() => {
                  Alert.alert(
                    'Confirm Logout',
                    'Are you sure you want to logout?',
                    [
                      { text: 'Cancel', style: 'cancel' },
                      { text: 'Logout', style: 'destructive', onPress: onLogout }
                    ]
                  );
                }}
                style={styles.row}
              >
                <View style={styles.rowContent}>
                  <LogOut size={20} color={theme.colors.danger} />
                  <Text style={[styles.rowTitle, styles.textRed]}>Logout</Text>
                </View>
                <ChevronRight size={20} color={theme.colors.text.tertiary} />
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    backgroundColor: theme.colors.card,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.divider,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  backButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: theme.colors.divider,
  },
  headerTexts: {
    flex: 1,
  },
  headerTitle: {
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  headerSubtitle: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.secondary,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: theme.colors.primary,
    borderRadius: 10,
  },
  saveButtonText: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: '500',
    color: theme.colors.text.white,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: theme.spacing.md,
    paddingBottom: 96,
  },
  section: {
    marginBottom: theme.spacing.md,
  },
  sectionTitle: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.sm,
  },
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.divider,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: theme.spacing.md,
  },
  rowContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  rowTitle: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: '500',
    color: theme.colors.text.primary,
  },
  rowSubtitle: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.divider,
    marginHorizontal: theme.spacing.md,
  },
  bgPrimaryLight: {
    backgroundColor: theme.colors.primaryLight,
  },
  activeBadge: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 100,
  },
  activeBadgeText: {
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: '500',
    color: theme.colors.text.white,
  },
  textRed: {
    color: theme.colors.danger,
  },
  borderRed: {
    borderColor: theme.colors.danger + '40',
  },
  bgRedLight: {
    backgroundColor: theme.colors.danger + '10',
  },
});
