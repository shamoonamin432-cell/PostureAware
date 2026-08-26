import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Alert, Platform, Image } from 'react-native';
import { ArrowLeft, User, Mail, Phone, Award, Briefcase, FileText, Upload, CheckCircle, X, Shield, Camera, MapPin, HelpCircle } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { authService } from '../services/authService';
import { API_URL } from '../config/api';

interface PhysioProfileScreenProps {
  onBack: () => void;
}

export default function PhysioProfileScreen({ onBack }: PhysioProfileScreenProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [experience, setExperience] = useState('');
  const [qualification, setQualification] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [cnic, setCnic] = useState('');
  const [googleMeetLink, setGoogleMeetLink] = useState('');
  const [verificationStatus, setVerificationStatus] = useState<'verified' | 'pending'>('pending');
  const [degreeCertificate, setDegreeCertificate] = useState<string | null>(null);
  const [licenseCertificate, setLicenseCertificate] = useState<string | null>(null);
  const [profilePicture, setProfilePicture] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  React.useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = await authService.getToken();
        if (!token) return;

        const response = await fetch(`${API_URL}/physio/profile`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (!response.ok) {
          throw new Error('Failed to fetch profile');
        }

        const data = await response.json();
        console.log('[PhysioProfileScreen] Received data:', data); // DEBUG LOG
        
        setFullName(data.name || '');
        setEmail(data.email || '');
        setPhone(data.phone || '');
        setAddress(data.address || '');
        setCity(data.city || '');
        setSpecialization(data.specialization || '');
        setExperience(data.experience || '');
        setQualification(data.qualification || '');
        setRegistrationNumber(data.registrationNumber || '');
        setCnic(data.cnic || '');
        setGoogleMeetLink(data.googleMeetLink || '');
        setVerificationStatus(data.isVerified ? 'verified' : 'pending');
        // Handle documents if needed
      } catch (error) {
        console.error(error);
      }
    };

    fetchProfile();
  }, []);

  const handleFileUpload = (type: 'degree' | 'license' | 'profile') => {
    const fileName = `${type}_document_new.pdf`;
    if (type === 'degree') {
      setDegreeCertificate(fileName);
      setVerificationStatus('pending');
    } else if (type === 'license') {
      setLicenseCertificate(fileName);
      setVerificationStatus('pending');
    } else if (type === 'profile') {
      setProfilePicture('profile_new.jpg'); // Simulating image
    }
  };

  const handleSave = async () => {
    try {
      const token = await authService.getToken();
      if (!token) return;

      const response = await fetch(`${API_URL}/physio/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: fullName,
          phone,
          address,
          city,
          specialization,
          experience,
          qualification,
          registrationNumber,
          cnic,
          googleMeetLink
        })
      });

      if (!response.ok) {
        throw new Error('Failed to update profile');
      }

      Alert.alert('Success', 'Profile updated successfully!');
      setIsEditing(false);
    } catch (error) {
      Alert.alert('Error', 'Failed to update profile');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <ArrowLeft size={24} color="#16A34A" />
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <View>
            <Text style={styles.headerTitle}>Profile Management</Text>
            <Text style={styles.headerSubtitle}>Manage your professional profile</Text>
          </View>
          {!isEditing ? (
            <TouchableOpacity
              onPress={() => setIsEditing(true)}
              style={styles.editButton}
            >
              <Text style={styles.editButtonText}>Edit Profile</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={handleSave}
              style={styles.saveButton}
            >
              <Text style={styles.saveButtonText}>Save Changes</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        {/* Verification Status */}
        <View style={[
          styles.verificationCard,
          verificationStatus === 'verified' ? styles.verifiedCard : styles.pendingCard
        ]}>
          <Shield 
            size={20} 
            color={verificationStatus === 'verified' ? '#16A34A' : '#CA8A04'} 
          />
          <View style={styles.verificationContent}>
            <Text style={[
              styles.verificationTitle,
              verificationStatus === 'verified' ? styles.verifiedText : styles.pendingText
            ]}>
              {verificationStatus === 'verified' ? 'Verified Professional' : 'Verification Pending'}
            </Text>
            <Text style={[
              styles.verificationMessage,
              verificationStatus === 'verified' ? styles.verifiedSubText : styles.pendingSubText
            ]}>
              {verificationStatus === 'verified'
                ? 'Your credentials have been verified by our admin team.'
                : 'Your updated credentials are under review. You will be notified once verified.'}
            </Text>
          </View>
        </View>

        {/* Profile Picture */}
        <View style={styles.profilePicContainer}>
          <View style={styles.profilePicWrapper}>
            <View style={styles.profilePicPlaceholder}>
              <User size={40} color="#94A3B8" />
            </View>
            {isEditing && (
              <TouchableOpacity 
                style={styles.cameraButton}
                onPress={() => handleFileUpload('profile')}
              >
                <Camera size={16} color="#FFFFFF" />
              </TouchableOpacity>
            )}
          </View>
          <Text style={styles.profilePicLabel}>Profile Picture</Text>
        </View>

        {/* Personal Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personal Information</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Full Name</Text>
            <View style={[styles.inputContainer, !isEditing && styles.disabledInput]}>
              <User size={18} color="#94A3B8" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                value={fullName}
                onChangeText={setFullName}
                editable={isEditing}
                placeholder="Full Name"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email Address</Text>
            <View style={[styles.inputContainer, !isEditing && styles.disabledInput]}>
              <Mail size={18} color="#94A3B8" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                editable={isEditing}
                placeholder="Email Address"
                keyboardType="email-address"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Phone Number</Text>
            <View style={[styles.inputContainer, !isEditing && styles.disabledInput]}>
              <Phone size={18} color="#94A3B8" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                value={phone}
                onChangeText={setPhone}
                editable={isEditing}
                placeholder="Phone Number"
                keyboardType="phone-pad"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Address</Text>
            <View style={[styles.inputContainer, !isEditing && styles.disabledInput]}>
              <MapPin size={18} color="#94A3B8" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                value={address}
                onChangeText={setAddress}
                editable={isEditing}
                placeholder="Full Address"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>City</Text>
            <View style={[styles.inputContainer, !isEditing && styles.disabledInput]}>
              <MapPin size={18} color="#94A3B8" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                value={city}
                onChangeText={setCity}
                editable={isEditing}
                placeholder="City (e.g. Gujranwala)"
              />
            </View>
          </View>
        </View>

        {/* Professional Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Professional Details</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Specialization</Text>
            <View style={[styles.inputContainer, !isEditing && styles.disabledInput]}>
              <Award size={18} color="#94A3B8" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                value={specialization}
                onChangeText={setSpecialization}
                editable={isEditing}
                placeholder="Specialization"
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={styles.label}>Experience (Years)</Text>
              <View style={[styles.inputContainer, !isEditing && styles.disabledInput]}>
                <Briefcase size={18} color="#94A3B8" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={experience}
                  onChangeText={setExperience}
                  editable={isEditing}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={styles.label}>Qualification</Text>
              <View style={[styles.inputContainer, !isEditing && styles.disabledInput]}>
                <Award size={18} color="#94A3B8" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={qualification.toUpperCase()}
                  onChangeText={setQualification}
                  editable={isEditing}
                />
              </View>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Registration Number</Text>
            <View style={[styles.inputContainer, !isEditing && styles.disabledInput]}>
              <FileText size={18} color="#94A3B8" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                value={registrationNumber}
                onChangeText={setRegistrationNumber}
                editable={isEditing}
                placeholder="REG-YYYYMMDD-XXXXX"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>CNIC</Text>
            <View style={[styles.inputContainer, !isEditing && styles.disabledInput]}>
              <FileText size={18} color="#94A3B8" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                value={cnic}
                onChangeText={setCnic}
                editable={isEditing}
                placeholder="13-digit CNIC"
                keyboardType="numeric"
              />
            </View>
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Google Meet Link</Text>
            <View style={[styles.inputContainer, !isEditing && styles.disabledInput]}>
              <FileText size={18} color="#94A3B8" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                value={googleMeetLink}
                onChangeText={setGoogleMeetLink}
                editable={isEditing}
                placeholder="https://meet.google.com/xxx-xxxx-xxx"
                autoCapitalize="none"
              />
              <TouchableOpacity 
                onPress={() => Alert.alert(
                  'How to get Google Meet Link?',
                  '1. Open Google Calendar or Google Meet.\n2. Click "New Meeting" -> "Create a meeting for later".\n3. Copy the link (e.g., https://meet.google.com/abc-defg-hij).\n4. This link will be your permanent meeting room for all appointments.',
                  [{ text: 'Got it!' }]
                )}
                style={styles.infoIcon}
              >
                <HelpCircle size={18} color="#16A34A" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Documents */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Documents & Certificates</Text>
          
          <View style={styles.documentCard}>
            <View style={styles.documentHeader}>
              <View style={styles.documentIcon}>
                <FileText size={20} color="#64748B" />
              </View>
              <View style={styles.documentInfo}>
                <Text style={styles.documentTitle}>Degree Certificate</Text>
                <Text style={styles.documentStatus}>
                  {degreeCertificate ? 'Uploaded' : 'Not uploaded'}
                </Text>
              </View>
            </View>
            {isEditing && (
              <TouchableOpacity 
                style={styles.uploadButton}
                onPress={() => handleFileUpload('degree')}
              >
                <Upload size={16} color="#64748B" />
                <Text style={styles.uploadButtonText}>Upload</Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.documentCard}>
            <View style={styles.documentHeader}>
              <View style={styles.documentIcon}>
                <FileText size={20} color="#64748B" />
              </View>
              <View style={styles.documentInfo}>
                <Text style={styles.documentTitle}>Medical License</Text>
                <Text style={styles.documentStatus}>
                  {licenseCertificate ? 'Uploaded' : 'Not uploaded'}
                </Text>
              </View>
            </View>
            {isEditing && (
              <TouchableOpacity 
                style={styles.uploadButton}
                onPress={() => handleFileUpload('license')}
              >
                <Upload size={16} color="#64748B" />
                <Text style={styles.uploadButtonText}>Upload</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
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
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  backButtonText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#16A34A',
    marginLeft: 4,
  },
  headerTitleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0F172A',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  editButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#16A34A',
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
  },
  editButtonText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#16A34A',
  },
  saveButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#16A34A',
  },
  saveButtonText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 40,
    gap: 20,
  },
  verificationCard: {
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    borderWidth: 1,
  },
  verifiedCard: {
    backgroundColor: '#F0FDF4',
    borderColor: '#BBF7D0',
  },
  pendingCard: {
    backgroundColor: '#FEFCE8',
    borderColor: '#FEF08A',
  },
  verificationContent: {
    flex: 1,
  },
  verificationTitle: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
  },
  verifiedText: {
    color: '#14532D',
  },
  pendingText: {
    color: '#713F12',
  },
  verificationMessage: {
    fontSize: 12,
    lineHeight: 18,
  },
  verifiedSubText: {
    color: '#15803D',
  },
  pendingSubText: {
    color: '#854D0E',
  },
  profilePicContainer: {
    alignItems: 'center',
    gap: 8,
  },
  profilePicWrapper: {
    position: 'relative',
  },
  profilePicPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#E2E8F0',
  },
  cameraButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#16A34A',
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  profilePicLabel: {
    fontSize: 13,
    color: '#64748B',
  },
  section: {
    gap: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
  },
  inputGroup: {
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
    color: '#475569',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
  },
  disabledInput: {
    backgroundColor: '#F8FAFC',
    borderColor: '#E2E8F0',
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: '#0F172A',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfWidth: {
    flex: 1,
  },
  documentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  documentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  documentIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  documentInfo: {
    gap: 2,
  },
  documentTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#0F172A',
  },
  documentStatus: {
    fontSize: 12,
    color: '#64748B',
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#F1F5F9',
  },
  uploadButtonText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#64748B',
  },
  infoIcon: {
    padding: 4,
  },
});
