import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, SafeAreaView, Platform, StatusBar, ActivityIndicator, KeyboardAvoidingView, ScrollView } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { API_URL } from '../config/api';

interface ForgotPasswordScreenProps {
  onBack: () => void;
}

function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <TouchableOpacity 
      onPress={onClick}
      style={styles.backButton}
    >
      <ChevronLeft size={24} color="white" />
    </TouchableOpacity>
  );
}

export default function ForgotPasswordScreen({ onBack }: ForgotPasswordScreenProps) {
  const [role, setRole] = useState<'patient' | 'physiotherapist' | 'admin' | null>(null);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [step, setStep] = useState<'role' | 'email' | 'otp' | 'password'>('role'); // role -> email -> otp -> password
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async () => {
    if (!email) {
      Alert.alert('Error', 'Please enter your registered email address');
      return;
    }
    
    setLoading(true);
    try {
       const response = await fetch(`${API_URL}/auth/forgot-password`, {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ email, role }) // Include role
       });
       
       const data = await response.json();
       if (!response.ok) throw new Error(data.message || 'Failed to send OTP');

       setStep('otp');
       Alert.alert('Success', 'OTP sent to your email.');
    } catch (error: any) {
       Alert.alert('Error', error.message);
    } finally {
       setLoading(false);
    }
  };

  const handleResetPassword = async () => {
     if (!otp || !newPassword) {
        Alert.alert('Error', 'Please enter OTP and new password');
        return;
     }

     setLoading(true);
     try {
       const response = await fetch(`${API_URL}/auth/reset-password`, {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ email, otp, newPassword })
       });
       
       const data = await response.json();
       if (!response.ok) throw new Error(data.message || 'Failed to reset password');

       Alert.alert('Success', 'Password reset successfully! Please login with your new password.', [
         { text: 'OK', onPress: onBack }
       ]);
     } catch (error: any) {
        Alert.alert('Error', error.message);
     } finally {
        setLoading(false);
     }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
          <View style={styles.container}>
            <BackButton onClick={step === 'role' ? onBack : () => setStep(prev => {
              if (prev === 'email') return 'role';
              if (prev === 'otp') return 'email';
              if (prev === 'password') return 'otp';
              return 'role';
            })} />
            
            <Text style={styles.title}>
              {step === 'role' ? 'Select Role' : 
               step === 'email' ? 'Forgot Password' : 'Reset Password'}
            </Text>

            <Text style={styles.description}>
              {step === 'role' ? 'Please select your account type.' :
               step === 'email' ? 'Enter your registered email to receive a 4-digit OTP.' : 
               'Enter the OTP sent to your email and your new password.'}
            </Text>

            {step === 'role' ? (
              <View style={{ marginTop: 20 }}>
                {['patient', 'physiotherapist', 'admin'].map((r) => (
                  <TouchableOpacity
                    key={r}
                    style={[
                      styles.sendButton, 
                      { backgroundColor: role === r ? '#5ab6a4' : '#fff', borderWidth: 1, borderColor: '#5ab6a4', marginBottom: 15 }
                    ]}
                    onPress={() => {
                      setRole(r as any);
                      setStep('email');
                    }}
                  >
                    <Text style={[styles.sendButtonText, { color: role === r ? '#fff' : '#5ab6a4', textTransform: 'capitalize' }]}>
                      {r === 'physiotherapist' ? 'Physiotherapist' : r === 'admin' ? 'Administrator' : 'Patient'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : step === 'email' ? (
              <>
                <View style={styles.inputContainer}>
                  <TextInput
                    placeholder="Registered Email Address"
                    placeholderTextColor="rgba(0,0,0,0.5)"
                    value={email}
                    onChangeText={setEmail}
                    style={styles.input}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>
                <TouchableOpacity 
                  onPress={handleSendOtp}
                  style={styles.sendButton}
                  disabled={loading}
                >
                  {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.sendButtonText}>Send OTP</Text>}
                </TouchableOpacity>
              </>
            ) : (
              <>
                 <View style={styles.inputContainer}>
                  <TextInput
                    placeholder="Enter 4-digit OTP"
                    placeholderTextColor="rgba(0,0,0,0.5)"
                    value={otp}
                    onChangeText={setOtp}
                    style={styles.input}
                    keyboardType="number-pad"
                    maxLength={4}
                  />
                </View>
                 <View style={styles.inputContainer}>
                  <TextInput
                    placeholder="New Password"
                    placeholderTextColor="rgba(0,0,0,0.5)"
                    value={newPassword}
                    onChangeText={setNewPassword}
                    style={styles.input}
                    secureTextEntry
                  />
                </View>
                <TouchableOpacity 
                  onPress={handleResetPassword}
                  style={styles.sendButton}
                  disabled={loading}
                >
                   {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.sendButtonText}>Reset Password</Text>}
                </TouchableOpacity>
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f9f6f0',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  container: {
    flex: 1,
    backgroundColor: '#f9f6f0',
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    color: 'black',
    marginTop: 60, // approximate top 104px minus safe area
    marginBottom: 20,
    marginLeft: 10,
  },
  description: {
    fontSize: 14,
    fontWeight: '300',
    color: '#252525',
    width: 321,
    marginLeft: 10,
    marginBottom: 40,
    lineHeight: 20,
  },
  inputContainer: {
    backgroundColor: 'rgba(196,196,196,0.2)',
    height: 50,
    borderRadius: 10,
    marginBottom: 50,
    justifyContent: 'center',
  },
  input: {
    width: '100%',
    height: '100%',
    paddingHorizontal: 16,
    fontSize: 14,
    color: 'black',
  },
  sendButton: {
    backgroundColor: '#5ab6a4',
    height: 50,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 50,
  },
  sendButtonText: {
    fontSize: 20,
    fontWeight: '600',
    color: 'white',
  },
  resendContainer: {
    alignItems: 'center',
    gap: 8,
  },
  resendText: {
    fontSize: 13,
    fontWeight: '600',
  },
  resendActive: {
    color: 'black',
  },
  resendInactive: {
    color: 'rgba(0,0,0,0.5)',
  },
  timerText: {
    fontSize: 13,
    fontWeight: '400',
    color: 'rgba(0,0,0,0.5)',
  },
  backButtonContainer: {
    position: 'absolute',
    bottom: 40,
    left: 40,
  },
  backButton: {
    width: 50,
    height: 50,
    backgroundColor: 'black',
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

