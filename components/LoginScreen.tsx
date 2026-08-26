import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path, G } from 'react-native-svg';
import svgPaths from "../imports/svg-32yfmnb0d9";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../config/firebase";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from '@react-navigation/native';
import { API_URL, TOKEN_KEY, USER_ROLE_KEY, USER_ID_KEY, USER_NAME_KEY } from '../config/api';

// Reusing the SVG illustration but styled to fit the new layout
function LoginIllustration() {
  return (
    <View style={styles.illustrationContainer}>
       <Svg width="100%" height="100%" viewBox="0 0 321 251" preserveAspectRatio="xMidYMid meet">
        <Path d={svgPaths.p6ccae00} fill="#CBCBCB" />
        <Path d={svgPaths.pf96ef80} fill="#CBCBCB" />
        <Path d={svgPaths.p3e812a40} fill="#CBCBCB" />
        <Path d={svgPaths.p24804160} fill="#CBCBCB" />
        <Path d={svgPaths.p385b3e00} fill="#CBCBCB" />
        <Path d={svgPaths.p28c4d900} fill="#E5E5E5" />
        <Path d={svgPaths.p27be4170} fill="#E5E5E5" />
        <Path d={svgPaths.pcf17d00} fill="#252525" opacity="0.2" />
        <Path d={svgPaths.p3e15c100} fill="#252525" />
        <Path d={svgPaths.p171ff980} fill="#252525" />
        <Path d={svgPaths.p9d78280} fill="#252525" />
        <Path d={svgPaths.p1d708d00} fill="#252525" />
        <Path d={svgPaths.p255ce400} fill="#252525" />
        <Path d={svgPaths.p211be380} fill="#252525" />
        <G>
          <Path d={svgPaths.p2e903e80} fill="#5CB8A3" />
          <Path d={svgPaths.p292034b0} fill="#5CB8A3" />
          <Path d={svgPaths.p2655ee00} fill="#5CB8A3" />
        </G>
        <Path d={svgPaths.p3f148fc0} fill="#F1F1F1" />
        <Path d={svgPaths.p31f1b180} fill="#F1F1F1" />
        <Path d={svgPaths.p1ca45580} fill="#F1F1F1" />
        <Path d={svgPaths.p387fd300} fill="#252525" />
        <Path d={svgPaths.p15a7e100} fill="#252525" />
        <Path d={svgPaths.pb5fea10} fill="#252525" />
        <Path d={svgPaths.p178fc380} fill="#CBCBCB" />
        <Path d={svgPaths.p11e6400} fill="#CBCBCB" />
        <Path d={svgPaths.p3eb59100} fill="#CBCBCB" />
        <Path d={svgPaths.p1a00b480} fill="#5CB8A3" />
      </Svg>
    </View>
  );
}

export default function LoginScreen() {
  const navigation = useNavigation<any>();
  const [screen, setScreen] = useState<'login' | 'forgot' | 'otp' | 'reset'>('login');
  const [otpContext, setOtpContext] = useState<'login' | 'reset'>('login');
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otp, setOtp] = useState(['', '', '', '']);
  
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (screen === 'otp' && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else if (timer === 0) {
      setCanResend(true);
    }
    return () => clearInterval(interval);
  }, [screen, timer]);

  // --- Logic Handlers ---

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter email and password');
      return;
    }

    try {
      setLoading(true);
      const cleanEmail = email.trim();
      
      // Firebase Login first to get token
      console.log('Attempting Firebase login for:', cleanEmail);
      const userCredential = await signInWithEmailAndPassword(auth, cleanEmail, password);
      console.log('Firebase login successful, getting token...');
      const token = await userCredential.user.getIdToken();

      // Backend Login
      console.log('Attempting Backend login...');
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ email: cleanEmail, password })
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.error === 'ACCOUNT_PENDING_APPROVAL') {
          throw new Error('Your account is pending admin approval.');
        }
        if (data.error === 'ACCOUNT_REJECTED') {
           throw new Error(data.message);
        }
        throw new Error(data.message || "Login failed");
      }

      // Check if direct login (Admin) or OTP required
      if (data.token) {
        await handleSuccessfulLogin(data);
      } else if (data.message === 'OTP sent to email') {
        setOtpContext('login');
        setScreen('otp');
        setOtp(['', '', '', '']);
        setTimer(30);
        setCanResend(false);
      } else {
         Alert.alert("Error", "Unexpected response from server");
      }

    } catch (error: any) {
      console.error('Login error:', error);
      Alert.alert('Login Failed', error.message || 'Unable to login. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      Alert.alert('Error', 'Please enter your registered email address');
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to send reset link');

      setOtpContext('reset');
      setScreen('otp');
      setOtp(['', '', '', '']);
      setTimer(30);
      setCanResend(false);
      Alert.alert('Success', 'OTP sent to your email');

    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (!canResend) return;
    
    setTimer(30);
    setCanResend(false);
    
    if (otpContext === 'login') {
      await handleLogin();
    } else {
      await handleForgotPassword();
    }
  };

  const handleVerifyOtp = async () => {
    const otpValue = otp.join('');
    if (otpValue.length !== 4) {
      Alert.alert('Error', 'Please enter the 4-digit code');
      return;
    }

    try {
      setLoading(true);

      if (otpContext === 'login') {
        // Verify Login OTP
        const response = await fetch(`${API_URL}/auth/verify-otp`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, otp: otpValue })
        });
        const userData = await response.json();
        if (!response.ok) throw new Error(userData.message || 'Verification failed');

        await handleSuccessfulLogin(userData);

      } else {
        // Verify Reset OTP
        const response = await fetch(`${API_URL}/auth/validate-reset-otp`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, otp: otpValue })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Invalid OTP');

        setScreen('reset');
      }

    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!newPassword || !confirmPassword) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    try {
      setLoading(true);
      const otpValue = otp.join('');
      const response = await fetch(`${API_URL}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp: otpValue, newPassword })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to reset password');

      Alert.alert('Success', 'Password updated successfully. Please login.');
      setScreen('login');
      setPassword('');
      setNewPassword('');
      setConfirmPassword('');

    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSuccessfulLogin = async (userData: any) => {
    const backendRole = userData.role === 'physio' ? 'physiotherapist' : userData.role;
    
    await AsyncStorage.multiSet([
      ["firebaseToken", userData.token],
      [TOKEN_KEY, userData.token],
      [USER_ROLE_KEY, backendRole],
      [USER_ID_KEY, userData._id],
      [USER_NAME_KEY, userData.name || 'User']
    ]);

    navigation.reset({
      index: 0,
      routes: [{ 
        name: "Home",
        params: { role: backendRole }
      }],
    });
  };

  // --- OTP Input Render ---
  const renderOtpInput = () => {
    const inputs: React.RefObject<TextInput>[] = Array(4).fill(0).map(() => React.createRef());

    const handleChange = (text: string, index: number) => {
      const newOtp = [...otp];
      newOtp[index] = text;
      setOtp(newOtp);

      if (text && index < 3) {
        inputs[index + 1].current?.focus();
      }
    };

    const handleKeyPress = (e: any, index: number) => {
      if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
        inputs[index - 1].current?.focus();
      }
    };

    return (
      <View style={styles.otpRow}>
        {otp.map((digit, index) => (
          <TextInput
            key={index}
            ref={inputs[index]}
            style={styles.otpBox}
            value={digit}
            onChangeText={(text) => handleChange(text, index)}
            onKeyPress={(e) => handleKeyPress(e, index)}
            keyboardType="number-pad"
            maxLength={1}
            selectTextOnFocus
          />
        ))}
      </View>
    );
  };

  // --- Screens ---

  if (screen === 'login') {
    return (
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={styles.container}>
        {/* Top Illustration */}
        <LoginIllustration />

        {/* Title */}
        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>
          sign in to access your account
        </Text>

        {/* Email Input */}
        <View style={styles.inputContainer}>
          <TextInput
            placeholder="Enter your email"
            placeholderTextColor="#999"
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
          <Ionicons name="mail-outline" size={20} color="#888" />
        </View>

        {/* Password Input */}
        <View style={styles.inputContainer}>
          <TextInput
            placeholder="Enter your Password"
            placeholderTextColor="#999"
            secureTextEntry={!showPassword}
            style={styles.input}
            value={password}
            onChangeText={setPassword}
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
             <Ionicons name={showPassword ? "eye-outline" : "eye-off-outline"} size={20} color="#888" />
          </TouchableOpacity>
        </View>

        {/* Forgot Password */}
        <TouchableOpacity style={styles.forgotContainer} onPress={() => setScreen('forgot')}>
          <Text style={styles.forgotText}>Forget password ?</Text>
        </TouchableOpacity>

        {/* Login Button */}
        <TouchableOpacity style={styles.loginButton} onPress={handleLogin} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.loginText}>login</Text>}
        </TouchableOpacity>

        {/* Register Links */}
        <View style={styles.registerContainer}>
          <Text style={styles.registerText}>
            Physiotherapist ?{" "}
            <Text
              style={styles.registerLink}
              onPress={() => navigation.navigate("PhysioRegister")}
            >
              Register now
            </Text>
          </Text>

          <Text style={styles.registerText}>
            User ?{" "}
            <Text
              style={styles.registerLink}
              onPress={() => navigation.navigate("Register")}
            >
              Register now
            </Text>
          </Text>
        </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  // Reuse similar style for Forgot Password
  if (screen === 'forgot') {
    return (
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={styles.container}>
            <View style={{ height: 100 }} /> 
            <Text style={styles.title}>Forgot Password</Text>
            <Text style={styles.subtitle}>Enter your email to receive a reset code</Text>

            <View style={styles.inputContainer}>
                <TextInput
                    placeholder="Enter your email"
                    placeholderTextColor="#999"
                    style={styles.input}
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                />
                <Ionicons name="mail-outline" size={20} color="#888" />
            </View>

            <TouchableOpacity style={styles.loginButton} onPress={handleForgotPassword} disabled={loading}>
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.loginText}>Send Code</Text>}
            </TouchableOpacity>

            <TouchableOpacity style={styles.forgotContainer} onPress={() => setScreen('login')}>
                 <Text style={[styles.forgotText, { marginTop: 20, textAlign: 'center', width: '100%' }]}>Back to Login</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  // Reuse similar style for OTP
  if (screen === 'otp') {
      return (
          <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
              <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                  <View style={styles.container}>
              <View style={{ height: 100 }} />
              <Text style={styles.title}>Verify OTP</Text>
              <Text style={styles.subtitle}>Enter the 4-digit code sent to your email</Text>

              {renderOtpInput()}

              <TouchableOpacity style={[styles.loginButton, { marginTop: 30 }]} onPress={handleVerifyOtp} disabled={loading}>
                  {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.loginText}>Verify</Text>}
              </TouchableOpacity>

              <View style={styles.resendContainer}>
                  {canResend ? (
                      <TouchableOpacity onPress={handleResendOtp}>
                          <Text style={styles.resendText}>Resend OTP</Text>
                      </TouchableOpacity>
                  ) : (
                      <Text style={styles.timerText}>Resend code in {timer}s</Text>
                  )}
              </View>

              <TouchableOpacity style={styles.forgotContainer} onPress={() => setScreen('login')}>
                   <Text style={[styles.forgotText, { marginTop: 20, textAlign: 'center', width: '100%' }]}>Back to Login</Text>
              </TouchableOpacity>
                  </View>
              </ScrollView>
          </KeyboardAvoidingView>
      );
  }

  // Reuse similar style for Reset Password
  if (screen === 'reset') {
      return (
          <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
              <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                  <View style={styles.container}>
             <View style={{ height: 60 }} />
              <Text style={styles.title}>Reset Password</Text>
              <Text style={styles.subtitle}>Create a new password</Text>

              <View style={styles.inputContainer}>
                  <TextInput
                      placeholder="New Password"
                      placeholderTextColor="#999"
                      secureTextEntry={!showNewPassword}
                      style={styles.input}
                      value={newPassword}
                      onChangeText={setNewPassword}
                  />
                  <TouchableOpacity onPress={() => setShowNewPassword(!showNewPassword)}>
                      <Ionicons name={showNewPassword ? "eye-outline" : "eye-off-outline"} size={20} color="#888" />
                  </TouchableOpacity>
              </View>

              <View style={styles.inputContainer}>
                  <TextInput
                      placeholder="Confirm Password"
                      placeholderTextColor="#999"
                      secureTextEntry={!showConfirmPassword}
                      style={styles.input}
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                  />
                  <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                      <Ionicons name={showConfirmPassword ? "eye-outline" : "eye-off-outline"} size={20} color="#888" />
                  </TouchableOpacity>
              </View>

              <TouchableOpacity style={styles.loginButton} onPress={handleResetPassword} disabled={loading}>
                  {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.loginText}>Reset Password</Text>}
              </TouchableOpacity>

              <TouchableOpacity style={styles.forgotContainer} onPress={() => setScreen('login')}>
                   <Text style={[styles.forgotText, { marginTop: 20, textAlign: 'center', width: '100%' }]}>Back to Login</Text>
              </TouchableOpacity>
                  </View>
              </ScrollView>
          </KeyboardAvoidingView>
      );
  }

  return null;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9F7F2",
    alignItems: "center",
    paddingHorizontal: 25,
  },

  illustrationContainer: {
    width: "100%",
    height: 200,
    marginTop: 10,
    marginBottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },

  title: {
    fontSize: 26,
    fontWeight: "600",
    marginTop: 0,
    color: "#000",
    alignSelf: "flex-start",
  },

  subtitle: {
    fontSize: 14,
    color: "#777",
    marginBottom: 25,
    alignSelf: "flex-start",
  },

  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EFEFEF",
    borderRadius: 12,
    paddingHorizontal: 15,
    height: 55,
    width: "100%",
    marginBottom: 15,
  },

  input: {
    flex: 1,
    fontSize: 15,
    color: "#000",
  },

  forgotContainer: {
    width: "100%",
    alignItems: "flex-end",
    marginBottom: 25,
  },

  forgotText: {
    fontSize: 13,
    color: "#5CB8A3",
  },

  loginButton: {
    backgroundColor: "#5CB8A3",
    width: "100%",
    height: 55,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 30,
    marginTop: 200,
  },

  loginText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    textTransform: "lowercase",
  },

  registerContainer: {
    alignItems: "center",
  },

  registerText: {
    fontSize: 13,
    color: "#000",
    marginBottom: 5,
  },

  registerLink: {
    color: "#5CB8A3",
    fontWeight: "500",
  },
  
  // OTP Styles
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '80%',
    marginBottom: 20,
  },
  otpBox: {
    width: 50,
    height: 55,
    backgroundColor: '#EFEFEF',
    borderRadius: 12,
    fontSize: 24,
    textAlign: 'center',
    color: '#000',
    fontWeight: '600',
  },
  resendContainer: {
    marginTop: 20,
    alignItems: 'center',
    width: '100%',
  },
  resendText: {
    color: '#5CB8A3',
    fontWeight: '600',
    fontSize: 14,
  },
  timerText: {
    color: '#777',
    fontSize: 14,
  }
});
