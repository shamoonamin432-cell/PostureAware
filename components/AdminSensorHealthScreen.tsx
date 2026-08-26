import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { ArrowLeft, CheckCircle, AlertTriangle, XCircle, RefreshCw, Zap, Thermometer, Gauge } from 'lucide-react-native';

interface AdminSensorHealthScreenProps {
  onBack: () => void;
}

const SENSOR_DATA = [
  { id: 'ESP32-001', user: 'Sarah Johnson', status: 'online', battery: 87, temperature: 42, accuracy: 98, lastSync: '2 min ago', signalStrength: 'excellent' },
  { id: 'ESP32-002', user: 'Michael Chen', status: 'online', battery: 72, temperature: 38, accuracy: 96, lastSync: '5 min ago', signalStrength: 'good' },
  { id: 'ESP32-003', user: 'Emily Rodriguez', status: 'warning', battery: 23, temperature: 45, accuracy: 92, lastSync: '15 min ago', signalStrength: 'fair' },
  { id: 'ESP32-004', user: 'David Park', status: 'online', battery: 94, temperature: 40, accuracy: 99, lastSync: '1 min ago', signalStrength: 'excellent' },
  { id: 'ESP32-005', user: 'Lisa Thompson', status: 'offline', battery: 0, temperature: 0, accuracy: 0, lastSync: '2 hours ago', signalStrength: 'none' },
  { id: 'ESP32-006', user: 'James Wilson', status: 'online', battery: 65, temperature: 41, accuracy: 97, lastSync: '3 min ago', signalStrength: 'good' },
];

export default function AdminSensorHealthScreen({ onBack }: AdminSensorHealthScreenProps) {
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      Alert.alert('Success', 'Sensor data refreshed!');
    }, 1500);
  };

  const handleResetSensor = (sensorId: string) => {
    Alert.alert(
      'Confirm Reset',
      `Are you sure you want to reset sensor ${sensorId}?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            console.log('Reset sensor:', sensorId);
            Alert.alert('Success', 'Sensor reset command sent!');
          },
        },
      ]
    );
  };

  const onlineCount = SENSOR_DATA.filter(s => s.status === 'online').length;
  const warningCount = SENSOR_DATA.filter(s => s.status === 'warning').length;
  const offlineCount = SENSOR_DATA.filter(s => s.status === 'offline').length;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <ArrowLeft size={24} color="#0F172A" />
          </TouchableOpacity>
          <View style={styles.headerTexts}>
            <Text style={styles.headerTitle}>Sensor Health Monitoring</Text>
            <Text style={styles.headerSubtitle}>ESP32 device status and diagnostics</Text>
          </View>
          <TouchableOpacity
            onPress={handleRefresh}
            style={styles.refreshButton}
            disabled={refreshing}
          >
            {refreshing ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <RefreshCw size={20} color="#FFFFFF" />
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
        {/* Status Overview */}
        <View style={styles.statusGrid}>
          <View style={styles.statusCard}>
            <CheckCircle size={24} color="#16a34a" style={styles.statusIcon} />
            <Text style={[styles.statusCount, { color: '#16a34a' }]}>{onlineCount}</Text>
            <Text style={styles.statusLabel}>Online</Text>
          </View>
          <View style={styles.statusCard}>
            <AlertTriangle size={24} color="#ca8a04" style={styles.statusIcon} />
            <Text style={[styles.statusCount, { color: '#ca8a04' }]}>{warningCount}</Text>
            <Text style={styles.statusLabel}>Warning</Text>
          </View>
          <View style={styles.statusCard}>
            <XCircle size={24} color="#dc2626" style={styles.statusIcon} />
            <Text style={[styles.statusCount, { color: '#dc2626' }]}>{offlineCount}</Text>
            <Text style={styles.statusLabel}>Offline</Text>
          </View>
        </View>

        {/* System Health Bar */}
        <View style={styles.healthBarContainer}>
          <View style={styles.healthBarHeader}>
            <Text style={styles.healthBarTitle}>Overall Health</Text>
            <Text style={styles.healthBarValue}>96%</Text>
          </View>
          <View style={styles.progressBarBackground}>
            <View style={[styles.progressBarFill, { width: '96%' }]} />
          </View>
          <Text style={styles.healthBarFooter}>1,198 / 1,247 devices operational</Text>
        </View>

        {/* Sensor List */}
        <View style={styles.sensorListContainer}>
          <Text style={styles.sectionTitle}>Device Status</Text>
          <View style={styles.sensorList}>
            {SENSOR_DATA.map((sensor) => (
              <View
                key={sensor.id}
                style={[
                  styles.sensorCard,
                  sensor.status === 'online' ? styles.borderGreen :
                  sensor.status === 'warning' ? styles.borderYellow :
                  styles.borderRed
                ]}
              >
                <View style={[
                  styles.sensorCardBackground,
                  sensor.status === 'online' ? styles.bgGreen :
                  sensor.status === 'warning' ? styles.bgYellow :
                  styles.bgRed
                ]} />
                
                <View style={styles.sensorHeader}>
                  <View style={styles.sensorInfo}>
                    <View style={styles.sensorIdRow}>
                      <Text style={styles.sensorId}>{sensor.id}</Text>
                      {sensor.status === 'online' && (
                        <View style={styles.statusBadge}>
                          <View style={styles.statusDotGreen} />
                          <Text style={styles.statusTextGreen}>Online</Text>
                        </View>
                      )}
                      {sensor.status === 'warning' && (
                        <View style={styles.statusBadge}>
                          <AlertTriangle size={12} color="#ca8a04" />
                          <Text style={styles.statusTextYellow}>Warning</Text>
                        </View>
                      )}
                      {sensor.status === 'offline' && (
                        <View style={styles.statusBadge}>
                          <XCircle size={12} color="#dc2626" />
                          <Text style={styles.statusTextRed}>Offline</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.sensorUser}>User: {sensor.user}</Text>
                    <Text style={styles.sensorSync}>Last sync: {sensor.lastSync}</Text>
                  </View>
                </View>

                {sensor.status !== 'offline' && (
                  <View style={styles.metricsGrid}>
                    <View style={styles.metricItem}>
                      <Zap size={16} color={sensor.battery > 30 ? '#16a34a' : '#dc2626'} />
                      <View>
                        <Text style={[styles.metricValue, { color: sensor.battery > 30 ? '#0F172A' : '#dc2626' }]}>
                          {sensor.battery}%
                        </Text>
                        <Text style={styles.metricLabel}>Battery</Text>
                      </View>
                    </View>
                    <View style={styles.metricItem}>
                      <Thermometer size={16} color={sensor.temperature < 50 ? '#2563EB' : '#dc2626'} />
                      <View>
                        <Text style={[styles.metricValue, { color: sensor.temperature < 50 ? '#0F172A' : '#dc2626' }]}>
                          {sensor.temperature}°C
                        </Text>
                        <Text style={styles.metricLabel}>Temp</Text>
                      </View>
                    </View>
                    <View style={styles.metricItem}>
                      <Gauge size={16} color="#9333ea" />
                      <View>
                        <Text style={styles.metricValue}>{sensor.accuracy}%</Text>
                        <Text style={styles.metricLabel}>Accuracy</Text>
                      </View>
                    </View>
                  </View>
                )}

                <View style={styles.actionButtons}>
                  <TouchableOpacity
                    onPress={() => Alert.alert('Diagnostics', `Viewing diagnostics for ${sensor.id}`)}
                    style={styles.diagnosticsButton}
                  >
                    <Text style={styles.diagnosticsButtonText}>View Diagnostics</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleResetSensor(sensor.id)}
                    style={styles.resetButton}
                  >
                    <Text style={styles.resetButtonText}>Reset Device</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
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
  header: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: '#F1F5F9', // hover effect simulation
  },
  headerTexts: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0F172A',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#64748B',
  },
  refreshButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: '#9333ea',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 96,
  },
  statusGrid: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  statusCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    alignItems: 'center',
  },
  statusIcon: {
    marginBottom: 4,
  },
  statusCount: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 2,
  },
  statusLabel: {
    fontSize: 11,
    color: '#64748B',
  },
  healthBarContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    marginBottom: 16,
  },
  healthBarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  healthBarTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  healthBarValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#16a34a',
  },
  progressBarBackground: {
    height: 12,
    backgroundColor: '#F1F5F9',
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#16a34a',
    borderRadius: 6,
  },
  healthBarFooter: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 8,
  },
  sensorListContainer: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 8,
  },
  sensorList: {
    gap: 8,
  },
  sensorCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  sensorCardBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.3,
  },
  borderGreen: { borderColor: '#bbf7d0' },
  borderYellow: { borderColor: '#fde047' },
  borderRed: { borderColor: '#fecaca' },
  bgGreen: { backgroundColor: '#f0fdf4' },
  bgYellow: { backgroundColor: '#fefce8' },
  bgRed: { backgroundColor: '#fef2f2' },
  sensorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  sensorInfo: {
    flex: 1,
  },
  sensorIdRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  sensorId: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0F172A',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statusDotGreen: {
    width: 8,
    height: 8,
    backgroundColor: '#22c55e',
    borderRadius: 4,
  },
  statusTextGreen: {
    fontSize: 11,
    fontWeight: '500',
    color: '#16a34a',
  },
  statusTextYellow: {
    fontSize: 11,
    fontWeight: '500',
    color: '#ca8a04',
  },
  statusTextRed: {
    fontSize: 11,
    fontWeight: '500',
    color: '#dc2626',
  },
  sensorUser: {
    fontSize: 12,
    color: '#64748B',
  },
  sensorSync: {
    fontSize: 11,
    color: '#94A3B8',
  },
  metricsGrid: {
    flexDirection: 'row',
    marginBottom: 12,
    gap: 12,
  },
  metricItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metricValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  metricLabel: {
    fontSize: 10,
    color: '#64748B',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0', // gray-200
  },
  diagnosticsButton: {
    flex: 1,
    paddingVertical: 8,
    backgroundColor: '#9333ea',
    borderRadius: 8,
    alignItems: 'center',
  },
  diagnosticsButtonText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  resetButton: {
    flex: 1,
    paddingVertical: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    alignItems: 'center',
  },
  resetButtonText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#0F172A',
  },
});
