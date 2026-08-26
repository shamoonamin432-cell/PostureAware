import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Home, Calendar, Settings, Activity, User, Users, FileText, Bot, Crown } from 'lucide-react-native';
import { authService } from '../services/authService';

// Patient Screens
import HomeScreen from '../components/HomeScreen';
import MembershipPlansScreen from '../components/MembershipPlansScreen';
import AppointmentsScreen from '../components/AppointmentsScreen';
import SettingsScreen from '../components/SettingsScreen';
import PatientChatWrapper from '../components/PatientChatWrapper';


// Physio Screens
import PhysiotherapistDashboard from '../components/PhysiotherapistDashboard';
import PhysioScheduleScreen from '../components/PhysioScheduleScreen';
import PhysioProfileScreen from '../components/PhysioProfileScreen';
import PhysioSettingsScreen from '../components/PhysioSettingsScreen';

// Admin Screens
import AdminDashboard from '../components/AdminDashboard';
import AdminUsersScreen from '../components/AdminUsersScreen';
import AdminSettingsScreen from '../components/AdminSettingsScreen';

const Tab = createBottomTabNavigator();

// --- Patient Tabs ---
function PatientAppointmentsWrapper({ navigation }: { navigation: any }) {
  return (
    <AppointmentsScreen 
      onBack={() => navigation.navigate('PatientHome')} 
      onBookNew={() => navigation.navigate('FindPhysiotherapist')}
    />
  );
}

function PatientSettingsWrapper({ navigation }: { navigation: any }) {
  const handleLogout = async () => {
    await authService.logout();
    navigation.reset({
      index: 0,
      routes: [{ name: "Login" }],
    });
  };

  return (
    <SettingsScreen 
      onBack={() => navigation.navigate('PatientHome')} 
      onLogout={handleLogout}
      onNavigate={(screen, params) => navigation.navigate(screen, params)}
    />
  );
}

export function PatientTabNavigator() {
  return (
    <Tab.Navigator
      id="PatientTabs"
      screenOptions={{
        headerShown: false,
        tabBarStyle: { paddingBottom: 5, paddingTop: 5, height: 60 },
        tabBarActiveTintColor: '#2563EB',
        tabBarInactiveTintColor: '#64748B',
      }}
    >
      <Tab.Screen 
        name="PatientHome" 
        component={HomeScreen} 
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, size }) => <Home color={color} size={size} />,
        }}
      />
      <Tab.Screen 
        name="PatientAppointments" 
        component={PatientAppointmentsWrapper} 
        options={{
          tabBarLabel: 'Appointments',
          tabBarIcon: ({ color, size }) => <Calendar color={color} size={size} />,
        }}
      />
      <Tab.Screen 
        name="PatientChat" 
        component={PatientChatWrapper} 
        options={{
          tabBarLabel: 'CareBot',
          tabBarIcon: ({ color, size }) => <Bot color={color} size={size} />,
        }}
      />
      <Tab.Screen 
        name="PatientSettings" 
        component={PatientSettingsWrapper} 
        options={{
          tabBarLabel: 'Settings',
          tabBarIcon: ({ color, size }) => <Settings color={color} size={size} />,
        }}
      />

    </Tab.Navigator>
  );
}

// --- Physio Tabs ---
function PhysioScheduleWrapper({ navigation }: { navigation: any }) {
  return <PhysioScheduleScreen onBack={() => navigation.navigate('PhysioDashboard')} navigation={navigation} />;
}

function PhysioProfileWrapper({ navigation }: { navigation: any }) {
  return <PhysioProfileScreen onBack={() => navigation.navigate('PhysioDashboard')} />;
}

function PhysioSettingsWrapper({ navigation }: { navigation: any }) {
  const handleLogout = async () => {
    await authService.logout();
    navigation.reset({
      index: 0,
      routes: [{ name: "Login" }],
    });
  };

  return (
    <PhysioSettingsScreen 
      onBack={() => navigation.navigate('PhysioDashboard')} 
      onLogout={handleLogout}
    />
  );
}

export function PhysioTabNavigator() {
  return (
    <Tab.Navigator
      id="PhysioTabs"
      screenOptions={{
        headerShown: false,
        tabBarStyle: { paddingBottom: 5, paddingTop: 5, height: 60 },
        tabBarActiveTintColor: '#16A34A',
        tabBarInactiveTintColor: '#64748B',
      }}
    >
      <Tab.Screen 
        name="PhysioDashboard" 
        component={PhysiotherapistDashboard} 
        options={{
          tabBarLabel: 'Dashboard',
          tabBarIcon: ({ color, size }) => <Activity color={color} size={size} />,
        }}
      />
      <Tab.Screen 
        name="PhysioSchedule" 
        component={PhysioScheduleWrapper} 
        options={{
          tabBarLabel: 'Schedule',
          tabBarIcon: ({ color, size }) => <Calendar color={color} size={size} />,
        }}
      />
      <Tab.Screen 
        name="PhysioProfile" 
        component={PhysioProfileWrapper} 
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color, size }) => <User color={color} size={size} />,
        }}
      />
      <Tab.Screen 
        name="PhysioSettings" 
        component={PhysioSettingsWrapper} 
        options={{
          tabBarLabel: 'Settings',
          tabBarIcon: ({ color, size }) => <Settings color={color} size={size} />,
        }}
      />
    </Tab.Navigator>
  );
}

// --- Admin Tabs ---
function AdminUsersWrapper({ navigation }: { navigation: any }) {
  return <AdminUsersScreen onBack={() => navigation.navigate('AdminDashboard')} />;
}

function AdminSettingsWrapper({ navigation }: { navigation: any }) {
  const handleLogout = async () => {
    await authService.logout();
    navigation.reset({
      index: 0,
      routes: [{ name: "Login" }],
    });
  };

  return (
    <AdminSettingsScreen 
      onBack={() => navigation.navigate('AdminDashboard')} 
      onLogout={handleLogout}
    />
  );
}

function AdminDashboardWrapper({ navigation }: { navigation: any }) {
  return <AdminDashboard navigation={navigation} />;
}

export function AdminTabNavigator() {
  return (
    <Tab.Navigator
      id="AdminTabs"
      screenOptions={{
        headerShown: false,
        tabBarStyle: { paddingBottom: 5, paddingTop: 5, height: 60 },
        tabBarActiveTintColor: '#DC2626',
        tabBarInactiveTintColor: '#64748B',
      }}
    >
      <Tab.Screen 
        name="AdminDashboard" 
        component={AdminDashboardWrapper} 
        options={{
          tabBarLabel: 'Dashboard',
          tabBarIcon: ({ color, size }) => <Activity color={color} size={size} />,
        }}
      />
      <Tab.Screen 
        name="AdminUsers" 
        component={AdminUsersWrapper} 
        options={{
          tabBarLabel: 'Users',
          tabBarIcon: ({ color, size }) => <Users color={color} size={size} />,
        }}
      />
      <Tab.Screen 
        name="AdminSettings" 
        component={AdminSettingsWrapper} 
        options={{
          tabBarLabel: 'Settings',
          tabBarIcon: ({ color, size }) => <Settings color={color} size={size} />,
        }}
      />
    </Tab.Navigator>
  );
}
