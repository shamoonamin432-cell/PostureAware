import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert, Modal, Platform, ActivityIndicator, KeyboardAvoidingView } from 'react-native';
import { User, Mail, Phone, Eye, EyeOff, ChevronDown, ChevronRight, Check } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface RegisterScreenProps {
  onBack: () => void;
  onRegister: (role: 'patient' | 'physiotherapist') => void;
}

import { theme } from '../theme';
import { authService } from '../services/authService';

const CustomPicker = ({ label, value, options, onSelect }: { label: string, value: string, options: { label: string, value: string }[], onSelect: (value: string) => void }) => {
  const [modalVisible, setModalVisible] = useState(false);

  return (
    <View>
      <TouchableOpacity onPress={() => setModalVisible(true)} style={styles.pickerButton}>
        <Text style={[styles.pickerText, !value && styles.placeholderText]}>
          {value ? options.find(opt => opt.value === value)?.label : label}
        </Text>
        <ChevronDown size={20} color={theme.colors.secondary} />
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <View style={{ backgroundColor: theme.colors.background, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 }}>
              <Text style={{ fontSize: 18, fontWeight: 'bold' }}>Select {label}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text style={{ color: theme.colors.primary, fontSize: 16 }}>Close</Text>
              </TouchableOpacity>
            </View>
            <ScrollView style={{ maxHeight: 300 }}>
              {options.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  style={{ paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: theme.colors.border }}
                  onPress={() => {
                    onSelect(option.value);
                    setModalVisible(false);
                  }}
                >
                  <Text style={{ fontSize: 16, color: value === option.value ? theme.colors.primary : theme.colors.text.primary }}>
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default function RegisterScreen({ onBack, onRegister }: RegisterScreenProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [phone, setPhone] = useState('');
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleRegister = async () => {
    console.log('Register button pressed');

    if (!fullName || !email || !password || !confirmPassword || !age || !gender || !agreedToTerms) {
      console.log('Validation failed: Missing fields');
      Alert.alert('Error', 'Please fill in all required fields and agree to terms.');
      return;
    }

    const cleanEmail = email.trim();
    const cleanPassword = password; // Do not trim password

    // Email Validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      Alert.alert('Error', 'Please enter a valid email address.');
      return;
    }

    // Password Strength Validation
    if (cleanPassword.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters long.');
      return;
    }
    // Optional: Add regex for complexity (uncomment if strict policy needed)
    // const passwordComplexity = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{8,}$/;
    // if (!passwordComplexity.test(cleanPassword)) {
    //   Alert.alert('Error', 'Password must contain at least one letter and one number.');
    //   return;
    // }

    if (password !== confirmPassword) {
      console.log('Validation failed: Passwords do not match');
      Alert.alert('Error', 'Passwords do not match.');
      return;
    }

    // Age Validation
    const ageNum = parseInt(age, 10);
    if (isNaN(ageNum) || ageNum < 1 || ageNum > 120) {
      Alert.alert('Error', 'Please enter a valid age (1-120).');
      return;
    }

    // Phone Validation (Optional but checked if provided)
    if (phone && !/^\d{10,15}$/.test(phone.replace(/[\s-]/g, ''))) {
      Alert.alert('Error', 'Please enter a valid phone number (10-15 digits).');
      return;
    }

    const heightCm = height ? Number(height) : undefined;
    const weightKg = weight ? Number(weight) : undefined;
    if (height && (!heightCm || heightCm <= 0)) {
      Alert.alert('Error', 'Please enter a valid height in cm.');
      return;
    }
    if (weight && (!weightKg || weightKg <= 0)) {
      Alert.alert('Error', 'Please enter a valid weight in kg.');
      return;
    }

    try {
      console.log('Attempting registration...');
      setSubmitting(true);

      // Use authService to register (automatically stores token)
      await authService.register({
        name: fullName,
        email,
        password,
        role: 'patient',
        age,
        height,
        weight,
        heightCm,
        weightKg,
        phone
      });

      console.log('Registration successful!');

      Alert.alert('Success', 'Account created successfully! You can now login with your email and password.', [
        {
          text: 'OK',
          onPress: () => onBack(), // Navigate back to Login
        },
      ]);
    } catch (error: any) {
      console.error('Registration Error:', error);
      Alert.alert('Error', error.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <Text style={styles.backButtonText}>Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Patient Registration</Text>
          <Text style={styles.subtitle}>Get started by creating a free account.</Text>
        </View>

        <View style={styles.form}>
          {/* Full Name */}
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Full Name"
              value={fullName}
              onChangeText={setFullName}
              placeholderTextColor={theme.colors.text.tertiary}
            />
            <User size={20} color={theme.colors.secondary} style={styles.inputIcon} />
          </View>

          {/* Email */}
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Valid email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor={theme.colors.text.tertiary}
            />
            <Mail size={20} color={theme.colors.secondary} style={styles.inputIcon} />
          </View>

          {/* Password */}
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Strong password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              placeholderTextColor={theme.colors.text.tertiary}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.inputIcon}>
              {showPassword ? <EyeOff size={20} color={theme.colors.secondary} /> : <Eye size={20} color={theme.colors.secondary} />}
            </TouchableOpacity>
          </View>

          {/* Confirm Password */}
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Confirm password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={!showConfirmPassword}
              placeholderTextColor={theme.colors.text.tertiary}
            />
            <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)} style={styles.inputIcon}>
              {showConfirmPassword ? <EyeOff size={20} color={theme.colors.secondary} /> : <Eye size={20} color={theme.colors.secondary} />}
            </TouchableOpacity>
          </View>

          {/* Age */}
          <View style={styles.inputContainer}>
            <TextInput
              style={[styles.input, { paddingLeft: 16 }]}
              placeholder="Age"
              value={age}
              onChangeText={setAge}
              keyboardType="numeric"
              placeholderTextColor={theme.colors.text.tertiary}
            />
          </View>

          {/* Gender */}
          <CustomPicker
            label="Gender"
            value={gender}
            options={[
              { label: 'Male', value: 'male' },
              { label: 'Female', value: 'female' },
              { label: 'Other', value: 'other' },
            ]}
            onSelect={setGender}
          />

          {/* Height & Weight */}
          <View style={styles.row}>
            <View style={[styles.inputContainer, { flex: 1, marginRight: 8 }]}>
              <TextInput
                style={[styles.input, { paddingLeft: 16 }]}
                placeholder="Height (cm)"
                value={height}
                onChangeText={setHeight}
                keyboardType="numeric"
                placeholderTextColor={theme.colors.text.tertiary}
              />
            </View>
            <View style={[styles.inputContainer, { flex: 1, marginLeft: 8 }]}>
              <TextInput
                style={[styles.input, { paddingLeft: 16 }]}
                placeholder="Weight (kg)"
                value={weight}
                onChangeText={setWeight}
                keyboardType="numeric"
                placeholderTextColor={theme.colors.text.tertiary}
              />
            </View>
          </View>

          {/* Phone */}
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Phone number (optional)"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              placeholderTextColor={theme.colors.text.tertiary}
            />
            <Phone size={20} color={theme.colors.secondary} style={styles.inputIcon} />
          </View>

          {/* Terms Checkbox */}
          <TouchableOpacity
            style={styles.termsContainer}
            onPress={() => setAgreedToTerms(!agreedToTerms)}
          >
            <View style={[styles.checkbox, agreedToTerms && styles.checkboxChecked]}>
              {agreedToTerms && <Check size={10} color="#FFFFFF" />}
            </View>
            <Text style={styles.termsText}>
              By checking the box you agree to our <Text style={styles.linkText}>Terms</Text> and <Text style={styles.linkText}>Conditions</Text>
            </Text>
          </TouchableOpacity>

          {/* Register Button */}
          <TouchableOpacity
            style={[styles.registerButton, submitting && { opacity: 0.7 }]}
            onPress={handleRegister}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color={theme.colors.text.white} />
            ) : (
              <Text style={styles.registerButtonText}>Create Account</Text>
            )}
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already a member? </Text>
            <TouchableOpacity onPress={onBack}>
              <Text style={styles.linkText}>Log in</Text>
            </TouchableOpacity>
          </View>
        </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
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
    marginBottom: theme.spacing.lg,
  },
  backButtonText: {
    color: theme.colors.primary,
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: theme.typography.fontWeights.medium,
  },
  title: {
    fontSize: theme.typography.fontSizes.xxl + 4, // 28
    fontWeight: theme.typography.fontWeights.bold,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    fontSize: theme.typography.fontSizes.lg,
    color: theme.colors.text.secondary,
  },
  form: {
    gap: theme.spacing.lg,
  },
  inputContainer: {
    backgroundColor: theme.colors.inputBackground,
    borderRadius: theme.borderRadius.md, // 12
    borderWidth: 0,
    borderColor: theme.colors.border,
    height: 55,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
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
  pickerButton: {
    backgroundColor: theme.colors.inputBackground,
    borderRadius: theme.borderRadius.md,
    borderWidth: 0,
    borderColor: theme.colors.border,
    height: 55,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.lg,
  },
  pickerText: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.text.primary,
  },
  placeholderText: {
    color: theme.colors.text.tertiary,
  },
  row: {
    flexDirection: 'row',
  },
  termsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.xs,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  checkboxChecked: {
    backgroundColor: theme.colors.primary,
  },
  termsText: {
    fontSize: theme.typography.fontSizes.xs + 2, // 12
    color: theme.colors.secondary,
    flex: 1,
  },
  linkText: {
    color: theme.colors.primary,
    fontWeight: theme.typography.fontWeights.bold,
  },
  registerButton: {
    backgroundColor: theme.colors.primary,
    height: 56,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: theme.spacing.lg,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  registerButtonText: {
    color: theme.colors.text.white,
    fontSize: theme.typography.fontSizes.xl,
    fontWeight: theme.typography.fontWeights.semibold,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: theme.spacing.lg,
  },
  footerText: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.secondary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: theme.colors.card,
    borderRadius: 16,
    padding: theme.spacing.xl,
    width: '80%',
    maxHeight: '60%',
  },
  modalTitle: {
    fontSize: theme.typography.fontSizes.xl,
    fontWeight: theme.typography.fontWeights.bold,
    marginBottom: theme.spacing.lg,
    textAlign: 'center',
  },
  optionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.divider,
  },
  optionText: {
    fontSize: theme.typography.fontSizes.lg,
    color: theme.colors.text.primary,
  },
  selectedOptionText: {
    color: theme.colors.primary,
    fontWeight: theme.typography.fontWeights.semibold,
  },
});
