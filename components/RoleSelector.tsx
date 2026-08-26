import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { User, Stethoscope, Shield } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface RoleSelectorProps {
  onSelectRole: (role: 'patient' | 'physiotherapist' | 'admin') => void;
}

export default function RoleSelector({ onSelectRole }: RoleSelectorProps) {
  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Welcome to PostureAware</Text>
          <Text style={styles.subtitle}>Select your role to continue</Text>
        </View>

        <View style={styles.content}>
          {/* Patient Role */}
          <TouchableOpacity
            onPress={() => onSelectRole('patient')}
            style={styles.card}
          >
            <View style={styles.cardContent}>
              <LinearGradient
                colors={['#2563EB', '#1d4ed8']}
                style={styles.iconContainer}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <User size={28} color="#FFFFFF" />
              </LinearGradient>
              <View style={styles.textContainer}>
                <Text style={styles.roleTitle}>End User</Text>
                <Text style={styles.roleDescription}>Track your posture health</Text>
              </View>
            </View>
          </TouchableOpacity>

          {/* Physiotherapist Role */}
          <TouchableOpacity
            onPress={() => onSelectRole('physiotherapist')}
            style={styles.card}
          >
            <View style={styles.cardContent}>
              <LinearGradient
                colors={['#10b981', '#059669']}
                style={styles.iconContainer}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Stethoscope size={28} color="#FFFFFF" />
              </LinearGradient>
              <View style={styles.textContainer}>
                <Text style={styles.roleTitle}>Physiotherapist</Text>
                <Text style={styles.roleDescription}>Manage patients & appointments</Text>
              </View>
            </View>
          </TouchableOpacity>

          {/* Admin Role */}
          <TouchableOpacity
            onPress={() => onSelectRole('admin')}
            style={styles.card}
          >
            <View style={styles.cardContent}>
              <LinearGradient
                colors={['#f59e0b', '#d97706']}
                style={styles.iconContainer}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Shield size={28} color="#FFFFFF" />
              </LinearGradient>
              <View style={styles.textContainer}>
                <Text style={styles.roleTitle}>Administrator</Text>
                <Text style={styles.roleDescription}>System management & monitoring</Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>© 2025 PostureAware</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 48,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#64748B',
    textAlign: 'center',
  },
  content: {
    alignItems: 'center',
    gap: 16,
  },
  card: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#64748B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    flex: 1,
  },
  roleTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 4,
  },
  roleDescription: {
    fontSize: 13,
    color: '#64748B',
  },
  footer: {
    marginTop: 48,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#94A3B8',
  },
});