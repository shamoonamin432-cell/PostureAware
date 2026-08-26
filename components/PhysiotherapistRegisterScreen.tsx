import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert, Platform, KeyboardAvoidingView } from 'react-native';
import { User, Mail, Phone, Eye, EyeOff, FileText, Upload, CheckCircle, X, MapPin, HelpCircle, ChevronDown, Check } from 'lucide-react-native';
import * as DocumentPicker from 'expo-document-picker';
import { Modal, FlatList } from 'react-native';
import { theme } from '../theme';
import { authService } from '../services/authService';
import { API_URL } from '../config/api';

interface PhysiotherapistRegisterScreenProps {
  onBack: () => void;
  onRegister: () => void;
}

export default function PhysiotherapistRegisterScreen({ onBack, onRegister }: PhysiotherapistRegisterScreenProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    password: '',
    registrationNumber: '',
    cnic: '',
    clinicalAddress: '',
    specialization: '',
    experience: '',
    qualification: '',
    googleMeetLink: '',
    city: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<{ uri: string; name: string; type: string; fieldName: string }[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [showCityPicker, setShowCityPicker] = useState(false);
  const [isOtherCity, setIsOtherCity] = useState(false);

  const PAKISTAN_CITIES = [
    'Karachi', 'Lahore', 'Faisalabad', 'Rawalpindi', 'Gujranwala', 
    'Peshawar', 'Multan', 'Hyderabad', 'Islamabad', 'Quetta', 
    'Sargodha', 'Sialkot', 'Bahawalpur', 'Sukkur', 'Other'
  ];

  const handleCitySelect = (city: string) => {
    if (city === 'Other') {
      setIsOtherCity(true);
      setFormData({ ...formData, city: '' });
    } else {
      setIsOtherCity(false);
      setFormData({ ...formData, city: city });
    }
    setShowCityPicker(false);
  };

  const handleFileUpload = async (fieldName: 'degreeCertificate' | 'licenseCertificate') => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        setUploadedFiles(prev => {
           // Remove existing file for this field if any
           const filtered = prev.filter(f => f.fieldName !== fieldName);
           return [...filtered, {
             uri: file.uri,
             name: file.name,
             type: file.mimeType || 'application/octet-stream',
             fieldName: fieldName
           }];
        });
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to pick document');
    }
  };

  const removeFile = (fieldName: string) => {
    setUploadedFiles(prev => prev.filter(f => f.fieldName !== fieldName));
  };

  const handleRegister = async () => {
    if (!formData.name || !formData.email || !formData.phone || !formData.password || !formData.address ||
      !formData.registrationNumber || !formData.cnic || !formData.clinicalAddress || !formData.specialization || !formData.experience ||
      !formData.qualification || !formData.googleMeetLink || !formData.city) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    // Google Meet Link Validation
    const meetLinkRegex = /^https:\/\/meet\.google\.com\/[a-z]{3}-[a-z]{4}-[a-z]{3}$/;
    if (!meetLinkRegex.test(formData.googleMeetLink.trim())) {
      Alert.alert('Error', 'Please enter a valid Google Meet link (e.g., https://meet.google.com/xxx-xxxx-xxx)');
      return;
    }

    // Email Validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      Alert.alert('Error', 'Please enter a valid email address.');
      return;
    }

    // Phone Validation
    const cleanPhone = formData.phone.replace(/[\s-]/g, '');
    if (!/^\d{10,15}$/.test(cleanPhone)) {
      Alert.alert('Error', 'Please enter a valid phone number (10-15 digits).');
      return;
    }

    // Password Validation
    if (formData.password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters long.');
      return;
    }

    // Experience Validation (must be numeric)
    const expNum = parseFloat(formData.experience);
    if (isNaN(expNum) || expNum < 0 || expNum > 60) {
      Alert.alert('Error', 'Please enter a valid experience (0-60 years).');
      return;
    }

    // Registration Number Validation (REG-YYYYMMDD-XXXXX)
    const regNumRegex = /^REG-\d{8}-\d{5}$/;
    if (!regNumRegex.test(formData.registrationNumber)) {
      Alert.alert('Error', 'Registration Number format must be REG-YYYYMMDD-XXXXX');
      return;
    }

    // CNIC Validation (13 digits)
    const cnicRegex = /^\d{13}$/;
    if (!cnicRegex.test(formData.cnic.replace(/[-\s]/g, ''))) {
      Alert.alert('Error', 'Please enter a valid 13-digit CNIC');
      return;
    }

    if (uploadedFiles.length < 2) {
      Alert.alert('Error', 'Please upload both Degree and License certificates');
      return;
    }

    if (!agreedToTerms) {
      Alert.alert('Error', 'Please agree to the Terms & Conditions');
      return;
    }

    try {
      setSubmitting(true);

      // 1. Upload Documents first
      const formDataUpload = new FormData();
      uploadedFiles.forEach(file => {
        formDataUpload.append(file.fieldName, {
          uri: file.uri,
          name: file.name,
          type: file.type,
        } as any);
      });

      const uploadResponse = await fetch(`${API_URL}/auth/upload-docs`, {
        method: 'POST',
        body: formDataUpload,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (!uploadResponse.ok) {
        throw new Error('Failed to upload documents');
      }

      const uploadResult = await uploadResponse.json();

      // 2. Register User with file paths
      await authService.register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: 'physiotherapist',
        phone: formData.phone,
        address: formData.address,
        registrationNumber: formData.registrationNumber,
        cnic: formData.cnic,
        clinicalAddress: formData.clinicalAddress,
        specialization: formData.specialization,
        experience: formData.experience,
        qualification: formData.qualification,
        googleMeetLink: formData.googleMeetLink,
        degreeCertificate: uploadResult.files.degreeCertificate,
        licenseCertificate: uploadResult.files.licenseCertificate,
      });

      Alert.alert(
        '✅ Registration Successful',
        'Your account has been created. Please wait for Admin approval. You will receive an email once approved.',
        [
          {
            text: 'OK',
            onPress: onBack, // Navigate back to Login/Role Selection instead of Dashboard
          },
        ]
      );
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1 }}
    >
      <View style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <Text style={styles.backButtonText}>Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Physiotherapist Registration</Text>
          <Text style={styles.subtitle}>Join our network of verified professionals</Text>
        </View>

        <View style={styles.form}>
          {/* Full Name */}
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Full Name"
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
              placeholderTextColor={theme.colors.text.tertiary}
            />
            <User size={20} color={theme.colors.text.secondary} style={styles.inputIcon} />
          </View>

          {/* Email */}
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Email Address"
              value={formData.email}
              onChangeText={(text) => setFormData({ ...formData, email: text })}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor={theme.colors.text.tertiary}
            />
            <Mail size={20} color={theme.colors.text.secondary} style={styles.inputIcon} />
          </View>

          {/* Phone */}
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Phone Number"
              value={formData.phone}
              onChangeText={(text) => setFormData({ ...formData, phone: text })}
              keyboardType="phone-pad"
              placeholderTextColor={theme.colors.text.tertiary}
            />
            <Phone size={20} color={theme.colors.text.secondary} style={styles.inputIcon} />
          </View>

          {/* Address */}
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Full Address"
              value={formData.address}
              onChangeText={(text) => setFormData({ ...formData, address: text })}
              placeholderTextColor={theme.colors.text.tertiary}
            />
            <MapPin size={20} color={theme.colors.text.secondary} style={styles.inputIcon} />
          </View>

          {/* Password */}
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Password"
              value={formData.password}
              onChangeText={(text) => setFormData({ ...formData, password: text })}
              secureTextEntry={!showPassword}
              placeholderTextColor={theme.colors.text.tertiary}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.inputIcon}>
              {showPassword ? <EyeOff size={20} color={theme.colors.text.secondary} /> : <Eye size={20} color={theme.colors.text.secondary} />}
            </TouchableOpacity>
          </View>

          {/* Professional Details Section */}
          <Text style={styles.sectionTitle}>Professional Details</Text>

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Registration Number (REG-YYYYMMDD-XXXXX)"
              value={formData.registrationNumber}
              onChangeText={(text) => setFormData({ ...formData, registrationNumber: text })}
              placeholderTextColor={theme.colors.text.tertiary}
            />
            <FileText size={20} color={theme.colors.text.secondary} style={styles.inputIcon} />
          </View>

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="CNIC (13 digits)"
              value={formData.cnic}
              onChangeText={(text) => setFormData({ ...formData, cnic: text })}
              keyboardType="numeric"
              maxLength={13}
              placeholderTextColor={theme.colors.text.tertiary}
            />
            <FileText size={20} color={theme.colors.text.secondary} style={styles.inputIcon} />
          </View>

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Clinical Address"
              value={formData.clinicalAddress}
              onChangeText={(text) => setFormData({ ...formData, clinicalAddress: text })}
              placeholderTextColor={theme.colors.text.tertiary}
            />
            <MapPin size={20} color={theme.colors.text.secondary} style={styles.inputIcon} />
          </View>

          <View style={styles.inputContainer}>
            {isOtherCity ? (
              <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="Enter your city"
                  value={formData.city}
                  onChangeText={(text) => setFormData({ ...formData, city: text })}
                  placeholderTextColor={theme.colors.text.tertiary}
                  autoFocus
                />
                <TouchableOpacity 
                  onPress={() => {
                    setIsOtherCity(false);
                    setFormData({ ...formData, city: '' });
                  }}
                  style={{ paddingRight: 10 }}
                >
                  <Text style={{ color: theme.colors.primary, fontSize: 12 }}>Back to List</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity 
                style={[styles.input, { justifyContent: 'center' }]} 
                onPress={() => setShowCityPicker(true)}
              >
                <Text style={{ color: formData.city ? theme.colors.text.primary : theme.colors.text.tertiary }}>
                  {formData.city || 'Select City'}
                </Text>
              </TouchableOpacity>
            )}
            <MapPin size={20} color={theme.colors.text.secondary} style={styles.inputIcon} />
            {!isOtherCity && (
              <TouchableOpacity 
                onPress={() => setShowCityPicker(true)}
                style={{ position: 'absolute', right: 45, top: 15 }}
              >
                <ChevronDown size={20} color={theme.colors.text.secondary} />
              </TouchableOpacity>
            )}
          </View>

          {/* City Selection Modal */}
          <Modal
            visible={showCityPicker}
            transparent={true}
            animationType="slide"
            onRequestClose={() => setShowCityPicker(false)}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.cityPickerContent}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Select Your City</Text>
                  <TouchableOpacity onPress={() => setShowCityPicker(false)}>
                    <X size={24} color={theme.colors.text.primary} />
                  </TouchableOpacity>
                </View>
                <FlatList
                  data={PAKISTAN_CITIES}
                  keyExtractor={(item) => item}
                  renderItem={({ item }) => (
                    <TouchableOpacity 
                      style={styles.cityOption}
                      onPress={() => handleCitySelect(item)}
                    >
                      <Text style={[
                        styles.cityOptionText,
                        formData.city === item && styles.selectedCityText
                      ]}>
                        {item}
                      </Text>
                      {formData.city === item && <Check size={20} color={theme.colors.primary} />}
                    </TouchableOpacity>
                  )}
                  contentContainerStyle={{ paddingBottom: 20 }}
                />
              </View>
            </View>
          </Modal>

          <View style={styles.inputContainer}>
            <TextInput
              style={[styles.input, { paddingLeft: 16 }]}
              placeholder="Specialization (e.g. Sports, Orthopedic)"
              value={formData.specialization}
              onChangeText={(text) => setFormData({ ...formData, specialization: text })}
              placeholderTextColor={theme.colors.text.tertiary}
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.inputContainer, { flex: 1, marginRight: 8 }]}>
              <TextInput
                style={[styles.input, { paddingLeft: 16 }]}
                placeholder="Experience (Years)"
                value={formData.experience}
                onChangeText={(text) => setFormData({ ...formData, experience: text })}
                keyboardType="numeric"
                placeholderTextColor={theme.colors.text.tertiary}
              />
            </View>
            <View style={[styles.inputContainer, { flex: 1, marginLeft: 8 }]}>
              <TextInput
                style={[styles.input, { paddingLeft: 16 }]}
                placeholder="Qualification"
                value={formData.qualification}
                onChangeText={(text) => setFormData({ ...formData, qualification: text })}
                placeholderTextColor={theme.colors.text.tertiary}
              />
            </View>
          </View>

          {/* Google Meet Link */}
          <View style={styles.inputContainer}>
            <TextInput
              style={[styles.input, { paddingLeft: 16 }]}
              placeholder="Google Meet Link (https://meet.google.com/xxx-xxxx-xxx)"
              value={formData.googleMeetLink}
              onChangeText={(text) => setFormData({ ...formData, googleMeetLink: text })}
              placeholderTextColor={theme.colors.text.tertiary}
              autoCapitalize="none"
            />
            <TouchableOpacity 
              style={styles.inputIcon}
              onPress={() => Alert.alert(
                'How to get Google Meet Link?',
                '1. Open Google Calendar or Google Meet.\n2. Click "New Meeting" -> "Create a meeting for later".\n3. Copy the link (e.g., https://meet.google.com/abc-defg-hij).\n4. This link will be your permanent meeting room for all appointments.',
                [{ text: 'Got it!' }]
              )}
            >
              <HelpCircle size={20} color={theme.colors.primary} />
            </TouchableOpacity>
          </View>

          {/* Document Upload Section */}
          <Text style={styles.sectionTitle}>Certifications</Text>
          <Text style={styles.helperText}>Please upload valid proof of your certifications</Text>

          {/* Degree Certificate */}
          <View style={styles.uploadContainer}>
            <Text style={styles.uploadLabel}>Degree Certificate (PDF/Image)</Text>
            {uploadedFiles.find(f => f.fieldName === 'degreeCertificate') ? (
              <View style={styles.filePreview}>
                <View style={styles.fileInfo}>
                  <CheckCircle size={20} color={theme.colors.success} />
                  <Text style={styles.fileName} numberOfLines={1}>
                    {uploadedFiles.find(f => f.fieldName === 'degreeCertificate')?.name}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => removeFile('degreeCertificate')}>
                  <X size={20} color={theme.colors.danger} />
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity style={styles.uploadButton} onPress={() => handleFileUpload('degreeCertificate')}>
                <Upload size={24} color={theme.colors.primary} />
                <Text style={styles.uploadButtonText}>Upload Degree</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* License Certificate */}
          <View style={styles.uploadContainer}>
            <Text style={styles.uploadLabel}>License Certificate (PDF/Image)</Text>
            {uploadedFiles.find(f => f.fieldName === 'licenseCertificate') ? (
              <View style={styles.filePreview}>
                <View style={styles.fileInfo}>
                  <CheckCircle size={20} color={theme.colors.success} />
                  <Text style={styles.fileName} numberOfLines={1}>
                    {uploadedFiles.find(f => f.fieldName === 'licenseCertificate')?.name}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => removeFile('licenseCertificate')}>
                  <X size={20} color={theme.colors.danger} />
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity style={styles.uploadButton} onPress={() => handleFileUpload('licenseCertificate')}>
                <Upload size={24} color={theme.colors.primary} />
                <Text style={styles.uploadButtonText}>Upload License</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Terms Checkbox */}
          <TouchableOpacity
            style={styles.termsContainer}
            onPress={() => setAgreedToTerms(!agreedToTerms)}
          >
            <View style={[styles.checkbox, agreedToTerms && styles.checkboxChecked]}>
              {agreedToTerms && <CheckCircle size={14} color={theme.colors.text.white} />}
            </View>
            <Text style={styles.termsText}>I agree to the Terms & Conditions</Text>
          </TouchableOpacity>

          {/* Register Button */}
          <TouchableOpacity style={styles.registerButton} onPress={handleRegister}>
            <Text style={styles.registerButtonText}>Submit Application</Text>
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity onPress={onBack}>
              <Text style={styles.linkText}>Login</Text>
            </TouchableOpacity>
          </View>
        </View>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollContent: {
    padding: theme.spacing.xl,
    paddingBottom: 40,
  },
  header: {
    marginBottom: theme.spacing.xl,
  },
  backButton: {
    marginBottom: theme.spacing.md,
  },
  backButtonText: {
    color: theme.colors.primary,
    fontSize: theme.typography.fontSizes.md,
    fontWeight: '500',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.text.secondary,
  },
  form: {
    gap: theme.spacing.md,
  },
  inputContainer: {
    backgroundColor: theme.colors.inputBackground,
    borderRadius: theme.borderRadius.md,
    borderWidth: 0,
    borderColor: theme.colors.border,
    height: 55,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
  },
  inputIcon: {
    marginLeft: theme.spacing.sm,
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.text.primary,
  },
  sectionTitle: {
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginTop: theme.spacing.xs,
    marginBottom: theme.spacing.xs,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  cityPickerContent: {
    backgroundColor: theme.colors.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '70%',
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  cityOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  cityOptionText: {
    fontSize: 16,
    color: theme.colors.text.primary,
  },
  selectedCityText: {
    color: theme.colors.primary,
    fontWeight: 'bold',
  },
  row: {
    flexDirection: 'row',
  },
  uploadButton: {
    borderWidth: 2,
    borderColor: theme.colors.primary,
    borderStyle: 'dashed',
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.primaryLight + '20', // low opacity
    gap: theme.spacing.xs,
    marginTop: theme.spacing.xs,
  },
  uploadText: {
    color: theme.colors.primary,
    fontSize: theme.typography.fontSizes.md,
    fontWeight: '500',
  },
  filesList: {
    gap: theme.spacing.xs,
  },
  fileItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.card,
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: theme.spacing.xs,
  },
  fileName: {
    flex: 1,
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.primary,
  },
  removeFileText: {
    color: theme.colors.danger,
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: '500',
  },
  termsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.xs,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: theme.colors.primary,
  },
  termsText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.secondary,
  },
  registerButton: {
    backgroundColor: theme.colors.primary,
    height: 56,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: theme.spacing.md,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  registerButtonText: {
    color: theme.colors.text.white,
    fontSize: theme.typography.fontSizes.md,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: theme.spacing.md,
  },
  footerText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.secondary,
  },
  linkText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.primary,
    fontWeight: 'bold',
  },
  helperText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing.md,
  },
  uploadContainer: {
    marginBottom: theme.spacing.md,
  },
  uploadLabel: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.xs,
    fontWeight: '500',
  },
  filePreview: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.card,
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: theme.spacing.sm,
  },
  fileInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  uploadButtonText: {
    color: theme.colors.primary,
    fontSize: theme.typography.fontSizes.md,
    fontWeight: '500',
  },
});
