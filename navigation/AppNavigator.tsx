import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { Alert, View, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../config/firebase";
import { USER_ROLE_KEY } from '../config/api';

// Auth & Core
import WelcomeScreen from '../components/WelcomeScreen';
import OnboardingScreen from '../components/OnboardingScreen';
import LoginScreen from '../components/LoginScreen';
import RegisterScreen from '../components/RegisterScreen';
import PhysiotherapistRegisterScreen from '../components/PhysiotherapistRegisterScreen';
import ForgotPasswordScreen from '../components/ForgotPasswordScreen';

// Dashboards
import PatientDashboard from '../components/HomeScreen';
import PhysiotherapistDashboard from '../components/PhysiotherapistDashboard';
import AdminDashboard from '../components/AdminDashboard';

// Patient Screens
import PatientNotificationsScreen from '../components/PatientNotificationsScreen';
import BookingModal from '../components/BookingModal';
import ChatScreen from '../components/ChatScreen';
import CircularProgress from '../components/CircularProgress';

import PostureHistoryScreen from '../components/PostureHistoryScreen';
import AppointmentsScreen from '../components/AppointmentsScreen';
import FindPhysiotherapistScreen from '../components/FindPhysiotherapistScreen';
import PhysiotherapistProfileScreen from '../components/PhysiotherapistProfileScreen'; // Public profile
import ExercisesScreen from '../components/ExercisesScreen';
import HealthReportScreen from '../components/HealthReportScreen';
import ExportReportScreen from '../components/ExportReportScreen';
import BadPostureScreen from '../components/BadPostureScreen';

// Physio Screens
import PhysioNotificationsScreen from '../components/PhysioNotificationsScreen';
import PhysioScheduleScreen from '../components/PhysioScheduleScreen';
import PhysioProfileScreen from '../components/PhysioProfileScreen';
import PatientListScreen from '../components/PatientListScreen';
import PatientDetailScreen from '../components/PatientDetailScreen';
import PhysioFeedbackScreen from '../components/PhysioFeedbackScreen';
import PhysioEarningsScreen from '../components/PhysioEarningsScreen';

// Admin Screens
import AdminNotificationsScreen from '../components/AdminNotificationsScreen';
import AdminUsersScreen from '../components/AdminUsersScreen';
import AdminPhysiotherapistsScreen from '../components/AdminPhysiotherapistsScreen';
import AdminPaymentsScreen from '../components/AdminPaymentsScreen';
import AdminCancellationsScreen from '../components/AdminCancellationsScreen';
import AdminSettingsScreen from '../components/AdminSettingsScreen';
import AdminDataOversightScreen from '../components/AdminDataOversightScreen';
import AdminSupportQueriesScreen from '../components/AdminSupportQueriesScreen';
import AdminSensorHealthScreen from '../components/AdminSensorHealthScreen';
import AdminServerHealthScreen from '../components/AdminServerHealthScreen';

// Other Orphans
import PaymentsScreen from '../components/PaymentsScreen'; // Patient Payments
import PhysioAvailabilityScreen from '../components/PhysioAvailabilityScreen';
import PostureAnalyticsScreen from '../components/PostureAnalyticsScreen';
import WeeklyAnalyticsScreen from '../components/WeeklyAnalyticsScreen';
import PrivacyControlScreen from '../components/PrivacyControlScreen';
import SubscriptionScreen from '../components/SubscriptionScreen';
import MembershipPlansScreen from '../components/MembershipPlansScreen';

const Stack = createStackNavigator();

import { PatientTabNavigator, PhysioTabNavigator, AdminTabNavigator } from './TabNavigator';
import NotificationManager from '../components/NotificationManager';

function HomeRoute({ route }: any) {
  const [role, setRole] = useState<string | null>(route.params?.role || null);
  const [loading, setLoading] = useState(!route.params?.role);

  useEffect(() => {
    if (!role) {
      const fetchRole = async () => {
        const storedRole = await AsyncStorage.getItem(USER_ROLE_KEY);
        setRole(storedRole);
        setLoading(false);
      };
      fetchRole();
    }
  }, [role]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }
  
  return (
    <>
      <NotificationManager />
      {role === 'physiotherapist' ? (
        <PhysioTabNavigator />
      ) : role === 'admin' ? (
        <AdminTabNavigator />
      ) : (
        <PatientTabNavigator />
      )}
    </>
  );
}

export default function AppNavigator() {
  const [isFirstLaunch, setIsFirstLaunch] = useState<boolean | null>(null); 
  const [initialRoute, setInitialRoute] = useState<string>("Login");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Check Onboarding Status
    const checkOnboarding = async () => {
      try {
        const value = await AsyncStorage.getItem('alreadyLaunched_v8');
        console.log('� [AppNavigator] Onboarding Status (v8):', value);

        if (value === null) {
          console.log('📱 [AppNavigator] Showing Onboarding...');
          setIsFirstLaunch(true);
          setInitialRoute("Onboarding");
          setLoading(false); // If onboarding needed, stop here
        } else {
          console.log('📱 [AppNavigator] Skipping Onboarding...');
          setIsFirstLaunch(false);
          // Don't set loading false yet, wait for Auth check
        }
      } catch (error) {
        setIsFirstLaunch(false);
      }
    };

    checkOnboarding();
  }, []);

  useEffect(() => {
    // 2. Check Auth State (only if not onboarding)
    if (isFirstLaunch !== false) return; 

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      try {
        if (user) {
          // User is signed in, check for role
          const role = await AsyncStorage.getItem(USER_ROLE_KEY);
          if (role) {
            setInitialRoute("Home");
            // Pass role via initialParams in Navigator, or handle via context
            // For Stack Navigator initialRoute, we can't easily pass params 
            // unless we render conditionally or use a wrapper.
            // A simpler way: We'll default to "Home" and let the HomeRoute component 
            // pick up the role from AsyncStorage if params are missing, 
            // OR better: we can store the role in a state and pass it.
          } else {
            // Edge case: User in Firebase but no role locally -> Go to Login to re-sync
            setInitialRoute("Login");
          }
        } else {
          setInitialRoute("Login");
        }
      } catch (error) {
        console.error("Auth check error:", error);
        setInitialRoute("Login");
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [isFirstLaunch]);

  if (loading || isFirstLaunch === null) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator 
        screenOptions={{ headerShown: false }} 
        initialRouteName={initialRoute} 
        id="AppStack"
      >
        
        {/* Onboarding Flow */}
        <Stack.Screen name="Onboarding">
          {({ navigation }) => (
            <OnboardingScreen 
              onContinue={async () => {
                await AsyncStorage.setItem('alreadyLaunched_v7', 'true');
                navigation.replace('Login');
              }} 
            />
          )}
        </Stack.Screen>

        {/* Auth Flow */}
        <Stack.Screen name="Login" component={LoginScreen} />

        <Stack.Screen name="Register">
            {({ navigation }) => (
                <RegisterScreen 
                    onBack={() => navigation.goBack()}
                    onRegister={() => navigation.navigate('Login')} 
                />
            )}
        </Stack.Screen>

        <Stack.Screen name="PhysioRegister">
            {({ navigation }) => (
                <PhysiotherapistRegisterScreen 
                    onBack={() => navigation.goBack()}
                    onRegister={() => navigation.navigate('Login')} 
                />
            )}
        </Stack.Screen>

        <Stack.Screen name="ForgotPassword">
            {({ navigation }) => (
                <ForgotPasswordScreen onBack={() => navigation.goBack()} />
            )}
        </Stack.Screen>

        <Stack.Screen name="Welcome">
          {({ navigation, route }) => {
            const role = (route.params as any)?.role;
            return (
              <WelcomeScreen onContinue={() => {
                 navigation.replace('Home', { role });
              }} />
            );
          }}
        </Stack.Screen>

        {/* Main Dashboard Dispatcher */}
        <Stack.Screen name="Home" component={HomeRoute} />

        {/* Patient Screens */}
        <Stack.Screen name="PatientNotifications">
            {({ navigation }) => <PatientNotificationsScreen onBack={() => navigation.goBack()} />}
        </Stack.Screen>

        <Stack.Screen name="PostureHistory">
            {({ navigation }) => <PostureHistoryScreen onBack={() => navigation.goBack()} />}
        </Stack.Screen>
        <Stack.Screen name="Appointments">
            {({ navigation }) => (
                <AppointmentsScreen 
                    onBack={() => navigation.goBack()} 
                    onBookNew={() => navigation.navigate('FindPhysiotherapist')}
                />
            )}
        </Stack.Screen>
        <Stack.Screen name="FindPhysiotherapist">
            {({ navigation }) => (
                <FindPhysiotherapistScreen 
                    onBack={() => navigation.goBack()} 
                    onViewProfile={(specialist) => navigation.navigate('PhysiotherapistProfile', { physiotherapist: specialist })}
                    onBookingSuccess={() => navigation.navigate('Appointments')}
                />
            )}
        </Stack.Screen>
        <Stack.Screen name="PhysiotherapistProfile">
            {({ navigation, route }) => (
                <PhysiotherapistProfileScreen 
                    onBack={() => navigation.goBack()}
                    onBookAppointment={() => Alert.alert('Booking', 'Please use the book button on the previous screen.')}
                    physiotherapist={(route.params as any)?.physiotherapist}
                />
            )}
        </Stack.Screen>
        <Stack.Screen name="Exercises">
            {({ navigation }) => <ExercisesScreen onBack={() => navigation.goBack()} />}
        </Stack.Screen>
        <Stack.Screen name="HealthReport">
            {({ navigation }) => (
                <HealthReportScreen 
                    onBack={() => navigation.goBack()} 
                    onExport={() => navigation.navigate('ExportReport')}
                />
            )}
        </Stack.Screen>
        <Stack.Screen name="ExportReport">
            {({ navigation }) => <ExportReportScreen onBack={() => navigation.goBack()} />}
        </Stack.Screen>
        <Stack.Screen name="BadPosture">
            {({ navigation }) => <BadPostureScreen onBack={() => navigation.goBack()} />}
        </Stack.Screen>
        <Stack.Screen name="PatientPayments">
            {({ navigation }) => <PaymentsScreen onBack={() => navigation.goBack()} />}
        </Stack.Screen>
        <Stack.Screen name="PostureAnalytics">
            {({ navigation }) => <PostureAnalyticsScreen onBack={() => navigation.goBack()} navigation={navigation} />}
        </Stack.Screen>
        <Stack.Screen name="WeeklyAnalytics">
            {({ navigation }) => <WeeklyAnalyticsScreen onBack={() => navigation.goBack()} />}
        </Stack.Screen>
        <Stack.Screen name="PrivacyControl">
            {({ navigation }) => <PrivacyControlScreen onBack={() => navigation.goBack()} />}
        </Stack.Screen>
        <Stack.Screen name="Subscription">
            {({ navigation, route }) => (
                <SubscriptionScreen 
                    onBack={() => navigation.goBack()} 
                    initialMembershipType={(route.params as any)?.membershipType}
                />
            )}
        </Stack.Screen>

        <Stack.Screen name="MembershipPlans">
            {({ navigation }) => <MembershipPlansScreen navigation={navigation} />}
        </Stack.Screen>

        {/* Physio Screens */}
        <Stack.Screen name="PhysioNotifications">
            {({ navigation }) => <PhysioNotificationsScreen onBack={() => navigation.goBack()} />}
        </Stack.Screen>
        <Stack.Screen name="PhysioAppointments">
            {({ navigation }) => <PhysioScheduleScreen onBack={() => navigation.goBack()} navigation={navigation} />}
        </Stack.Screen>
        <Stack.Screen name="PhysioProfile">
            {({ navigation }) => <PhysioProfileScreen onBack={() => navigation.goBack()} />}
        </Stack.Screen>
        <Stack.Screen name="PhysioPatients">
            {({ navigation }) => (
                <PatientListScreen 
                    onBack={() => navigation.goBack()}
                    onViewPatient={(patientId) => navigation.navigate('PatientDetail', { patientId })}
                />
            )}
        </Stack.Screen>
        <Stack.Screen name="PatientDetail">
            {({ navigation, route }) => (
                <PatientDetailScreen 
                    onBack={() => navigation.goBack()}
                    patientId={(route.params as any)?.patientId}
                    navigation={navigation}
                />
            )}
        </Stack.Screen>
        <Stack.Screen name="PhysioFeedback">
            {({ navigation }) => <PhysioFeedbackScreen onBack={() => navigation.goBack()} />}
        </Stack.Screen>
        <Stack.Screen name="PhysioEarnings">
            {({ navigation }) => <PhysioEarningsScreen onBack={() => navigation.goBack()} />}
        </Stack.Screen>

        {/* Admin Screens */}
        <Stack.Screen name="AdminNotifications">
            {({ navigation }) => <AdminNotificationsScreen onBack={() => navigation.goBack()} />}
        </Stack.Screen>
        <Stack.Screen name="AdminUsers">
            {({ navigation }) => <AdminUsersScreen onBack={() => navigation.goBack()} />}
        </Stack.Screen>
        <Stack.Screen name="AdminPhysiotherapists">
            {({ navigation }) => <AdminPhysiotherapistsScreen onBack={() => navigation.goBack()} />}
        </Stack.Screen>
        <Stack.Screen name="AdminPayments">
            {({ navigation }) => <AdminPaymentsScreen onBack={() => navigation.goBack()} />}
        </Stack.Screen>
        <Stack.Screen name="AdminCancellations">
            {({ navigation }) => <AdminCancellationsScreen onBack={() => navigation.goBack()} />}
        </Stack.Screen>
        <Stack.Screen name="AdminSettings">
            {({ navigation }) => <AdminSettingsScreen onBack={() => navigation.goBack()} />}
        </Stack.Screen>
        <Stack.Screen name="AdminDataOversight">
            {({ navigation }) => <AdminDataOversightScreen onBack={() => navigation.goBack()} />}
        </Stack.Screen>
        <Stack.Screen name="AdminSupportQueries">
            {({ navigation }) => (
                <AdminSupportQueriesScreen 
                    onBack={() => navigation.goBack()}
                />
            )}
        </Stack.Screen>
        <Stack.Screen name="AdminSensorHealth">
            {({ navigation }) => <AdminSensorHealthScreen onBack={() => navigation.goBack()} />}
        </Stack.Screen>
        <Stack.Screen name="AdminServerHealth">
            {({ navigation }) => <AdminServerHealthScreen onBack={() => navigation.goBack()} />}
        </Stack.Screen>


      </Stack.Navigator>
    </NavigationContainer>
  );
}
