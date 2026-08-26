import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, SafeAreaView, Switch, Alert } from 'react-native';
import { ChevronLeft, Shield, Eye, Database, FileText, Download, Trash2 } from 'lucide-react-native';

interface PrivacyControlScreenProps {
  onBack: () => void;
}

export default function PrivacyControlScreen({ onBack }: PrivacyControlScreenProps) {
  const [dataSharing, setDataSharing] = useState({
    postureData: true,
    appointmentHistory: true,
    exerciseProgress: false,
    personalInfo: false,
    sensorData: true
  });

  const toggleSetting = (key: keyof typeof dataSharing) => {
    setDataSharing(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleSave = () => {
    Alert.alert('Success', 'Privacy settings saved successfully!');
    onBack();
  };

  const handleExportData = () => {
    Alert.alert('Export Data', 'Your data export has been requested. You will receive an email with the download link shortly.');
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'Are you sure you want to delete your account? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => {
            Alert.alert('Account Deleted', 'Your account has been scheduled for deletion.');
            onBack(); // Assuming this logs out or goes back
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <ChevronLeft size={24} color="#1E293B" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Privacy & Data</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
          
          <View style={styles.infoBox}>
            <Shield size={24} color="#2563EB" style={styles.infoIcon} />
            <Text style={styles.infoText}>
              Control how your data is shared and managed. We value your privacy and give you full control over your information.
            </Text>
          </View>

          {/* Data Sharing Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Data Sharing</Text>
            
            <View style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <View style={styles.settingLabelRow}>
                  <Database size={18} color="#64748B" />
                  <Text style={styles.settingLabel}>Posture Analysis Data</Text>
                </View>
                <Text style={styles.settingDescription}>Allow physiotherapists to view your analysis</Text>
              </View>
              <Switch
                value={dataSharing.postureData}
                onValueChange={() => toggleSetting('postureData')}
                trackColor={{ false: '#CBD5E1', true: '#BFDBFE' }}
                thumbColor={dataSharing.postureData ? '#2563EB' : '#F1F5F9'}
              />
            </View>

            <View style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <View style={styles.settingLabelRow}>
                  <FileText size={18} color="#64748B" />
                  <Text style={styles.settingLabel}>Appointment History</Text>
                </View>
                <Text style={styles.settingDescription}>Share past appointments with new doctors</Text>
              </View>
              <Switch
                value={dataSharing.appointmentHistory}
                onValueChange={() => toggleSetting('appointmentHistory')}
                trackColor={{ false: '#CBD5E1', true: '#BFDBFE' }}
                thumbColor={dataSharing.appointmentHistory ? '#2563EB' : '#F1F5F9'}
              />
            </View>
          </View>

          {/* Data Management Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Data Management</Text>
            
            <TouchableOpacity style={styles.actionButton} onPress={handleExportData}>
              <View style={styles.actionContent}>
                <Download size={20} color="#1E293B" />
                <View style={styles.actionTextContainer}>
                  <Text style={styles.actionTitle}>Export My Data</Text>
                  <Text style={styles.actionDescription}>Download a copy of your personal data</Text>
                </View>
              </View>
              <ChevronLeft size={20} color="#94A3B8" style={{ transform: [{ rotate: '180deg' }] }} />
            </TouchableOpacity>

            <TouchableOpacity style={[styles.actionButton, styles.deleteButton]} onPress={handleDeleteAccount}>
              <View style={styles.actionContent}>
                <Trash2 size={20} color="#EF4444" />
                <View style={styles.actionTextContainer}>
                  <Text style={[styles.actionTitle, styles.deleteText]}>Delete Account</Text>
                  <Text style={styles.actionDescription}>Permanently remove your account and data</Text>
                </View>
              </View>
              <ChevronLeft size={20} color="#94A3B8" style={{ transform: [{ rotate: '180deg' }] }} />
            </TouchableOpacity>
          </View>

        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveButtonText}>Save Changes</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1E293B',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#EFF6FF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    alignItems: 'flex-start',
  },
  infoIcon: {
    marginRight: 12,
    marginTop: 2,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#1E40AF',
    lineHeight: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 16,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1E293B',
    marginLeft: 8,
  },
  settingDescription: {
    fontSize: 13,
    color: '#64748B',
    marginLeft: 26, // Align with text start
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  deleteButton: {
    borderColor: '#FEE2E2',
    backgroundColor: '#FEF2F2',
  },
  actionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  actionTextContainer: {
    marginLeft: 12,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1E293B',
  },
  deleteText: {
    color: '#EF4444',
  },
  actionDescription: {
    fontSize: 13,
    color: '#64748B',
  },
  footer: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  saveButton: {
    backgroundColor: '#2563EB',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
