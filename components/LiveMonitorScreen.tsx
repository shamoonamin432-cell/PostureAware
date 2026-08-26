import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, Platform, StatusBar, Animated, TouchableOpacity, Alert, Linking } from 'react-native';
import io, { Socket } from 'socket.io-client';
import { Activity, Play, Square, Download, CheckCircle2 } from 'lucide-react-native';
import { theme } from '../theme';
import { API_URL } from '../config/api';

type SensorPayload = {
  [key: string]: number | string | Date | boolean | undefined;
  timestamp?: string | Date;
  isRecording?: boolean;
  sampleCount?: number;
};

const INITIAL_SENSORS = [
  'fsr1', 'fsr2', 'fsr3', 'fsr4', 'fsr5', 'fsr6',
  'fsr7', 'fsr8', 'fsr9'
];

const POSTURES = [
  { id: 0, label: 'Ideal' },
  { id: 1, label: 'Left' },
  { id: 2, label: 'Right' },
  { id: 3, label: 'Forward' },
  { id: 4, label: 'Backward' }
];

function getStatus(value: number) {
  if (value === 0) return { label: 'No Data', color: '#6B7280' };
  if (value < 50) {
    return { label: 'No Pressure', color: '#6B7280' };
  }
  if (value < 500) {
    return { label: 'Light', color: '#3B82F6' };
  }
  if (value < 1500) {
    return { label: 'Medium', color: '#F97316' };
  }
  return { label: 'High', color: '#DC2626' };
}

export default function LiveMonitorScreen() {
  const [data, setData] = useState<Record<string, number>>({
    fsr1: 0, fsr2: 0, fsr3: 0, fsr4: 0, fsr5: 0, fsr6: 0,
    fsr7: 0, fsr8: 0, fsr9: 0
  });
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  
  // Posture Collection State
  const [selectedLabel, setSelectedLabel] = useState<number | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [sampleCount, setSampleCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [lastSampleCount, setLastSampleCount] = useState(0);

  // ... blinkAnim and highlightAnims ...

  useEffect(() => {
    if (lastSampleCount < 35 && sampleCount >= 35) {
      setIsRecording(false);
      Alert.alert('Collection Complete', '35 samples have been collected. Recording stopped.');
    }
    setLastSampleCount(sampleCount);
  }, [sampleCount]);

  const blinkAnim = useRef(new Animated.Value(0)).current;
  const highlightAnims = useRef<Record<string, Animated.Value>>({}).current;

  // Initialize animations for each sensor
  useEffect(() => {
    INITIAL_SENSORS.forEach(key => {
      if (!highlightAnims[key]) {
        highlightAnims[key] = new Animated.Value(0);
      }
    });
  }, []);

  const socketUrl = useMemo(() => {
    try {
      const api = new URL(API_URL);
      return `${api.protocol}//${api.hostname}:5000`;
    } catch {
      return 'http://localhost:5000';
    }
  }, []);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(blinkAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(blinkAnim, { toValue: 0, duration: 600, useNativeDriver: true })
      ])
    );
    loop.start();

    return () => {
      loop.stop();
      blinkAnim.stopAnimation();
    };
  }, [blinkAnim]);

  const triggerHighlight = (key: string) => {
    if (highlightAnims[key]) {
      highlightAnims[key].setValue(1);
      Animated.timing(highlightAnims[key], {
        toValue: 0,
        duration: 500,
        useNativeDriver: false
      }).start();
    }
  };

  useEffect(() => {
    const socket: Socket = io(socketUrl, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000
    });

    socket.on('connect', () => {
      console.log('Connected to Socket.io live monitor at:', socketUrl);
    });

    socket.on('connect_error', (error) => {
      console.error('Socket Connection Error:', error);
    });

    // Handle legacy fsr-update (fsr1-6)
    socket.on('fsr-update', (payload: any) => {
      console.log('Received fsr-update:', payload);
      const { isRecording: rec, sampleCount: count, timestamp, sessionId, ...sensors } = payload;
      
      setData(prev => ({ ...prev, ...sensors }));
      setLastUpdated(new Date(timestamp || Date.now()));
      
      if (rec !== undefined) setIsRecording(rec);
      if (count !== undefined) setSampleCount(count);

      Object.keys(sensors).forEach(key => {
        if (key.startsWith('fsr')) triggerHighlight(key);
      });
    });

    // Handle generic sensor-update (sensor_7, sensor_8, sensor_9, etc.)
    socket.on('sensor-update', (payload: any) => {
      const { deviceId, value, sensors, timestamp, isRecording: rec, sampleCount: count } = payload;

      setLastUpdated(new Date(timestamp || Date.now()));
      if (rec !== undefined) setIsRecording(rec);
      if (count !== undefined) setSampleCount(count);

      if (deviceId && value !== undefined) {
        // NodeMCU single value
        setData(prev => ({ ...prev, [deviceId]: value }));
        triggerHighlight(deviceId);
      } else if (sensors) {
        // Multi-sensor payload
        const updates: Record<string, number> = {};
        Object.entries(sensors).forEach(([k, v]) => {
          if (v !== undefined && v !== null) {
            updates[k] = v as number;
            triggerHighlight(k);
          }
        });
        setData(prev => ({ ...prev, ...updates }));
      }
    });

    socket.on('disconnect', () => {
      console.log('Socket.io disconnected from live monitor');
    });

    return () => {
      socket.disconnect();
    };
  }, [socketUrl]);

  const handleStartRecording = async () => {
    if (selectedLabel === null) {
      Alert.alert('Selection Required', 'Please select a posture before starting.');
      return;
    }

    const startUrl = `${API_URL}/sensor-data/start`;
    console.log("Attempting to start recording at:", startUrl);
    console.log("Sending Label:", selectedLabel);

    try {
      setLoading(true);
      const response = await fetch(startUrl, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({ label: selectedLabel })
      });

      console.log("Response Status:", response.status);
      const result = await response.json();
      console.log("Response Data:", result);

      if (response.ok) {
        setIsRecording(true);
        setSampleCount(0);
        setLastSampleCount(0);
      } else {
        Alert.alert('Server Error', result.message || 'Failed to start recording');
      }
    } catch (err: any) {
      console.error('Start Recording Error:', err);
      Alert.alert('Network Error', `Could not connect to server at ${startUrl}. ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleStopRecording = async () => {
    const stopUrl = `${API_URL}/sensor-data/stop`;
    console.log("Attempting to stop recording at:", stopUrl);

    try {
      setLoading(true);
      const response = await fetch(stopUrl, {
        method: 'POST',
        headers: { 'Accept': 'application/json' }
      });

      console.log("Response Status:", response.status);
      const result = await response.json();

      if (response.ok) {
        setIsRecording(false);
      } else {
        Alert.alert('Error', result.message || 'Failed to stop recording');
      }
    } catch (err: any) {
      console.error('Stop Recording Error:', err);
      Alert.alert('Network Error', `Failed to stop: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadCSV = () => {
    const downloadUrl = `${API_URL}/sensor-data/download`;
    Linking.openURL(downloadUrl).catch(() => {
      Alert.alert('Error', 'Could not open download link');
    });
  };

  const blinkStyle = {
    opacity: blinkAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [0.2, 1]
    })
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Activity size={22} color={theme.colors.primary} />
            <Text style={styles.headerTitle}>Live Chair Sensor Monitor</Text>
          </View>
          <View style={styles.liveBadge}>
            <Animated.View style={[styles.liveDot, blinkStyle]} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        </View>

        {/* Posture Control Panel */}
        <View style={styles.controlPanel}>
          <Text style={styles.panelTitle}>POSTURE CONTROL PANEL</Text>
          
          <View style={styles.postureButtons}>
            {POSTURES.map(posture => (
              <TouchableOpacity
                key={posture.id}
                style={[
                  styles.postureButton,
                  selectedLabel === posture.id && styles.postureButtonActive,
                  isRecording && styles.postureButtonDisabled,
                  selectedLabel === posture.id && { flexDirection: 'row', alignItems: 'center', gap: 6 }
                ]}
                onPress={() => {
                  if (!isRecording) {
                    console.log("Selected Posture ID:", posture.id);
                    setSelectedLabel(posture.id);
                  }
                }}
                disabled={isRecording}
              >
                {selectedLabel === posture.id && <CheckCircle2 size={14} color={theme.colors.primary} />}
                <Text style={[
                  styles.postureButtonText,
                  selectedLabel === posture.id && styles.postureButtonTextActive
                ]}>
                  {posture.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.recordingSection}>
            <View style={styles.recStatus}>
              <Text style={styles.recLabel}>Selected Posture: </Text>
              <Text style={styles.recValue}>
                {selectedLabel !== null ? POSTURES.find(p => p.id === selectedLabel)?.label : 'None'}
              </Text>
            </View>

            <View style={styles.actionButtons}>
              {!isRecording ? (
                <TouchableOpacity
                  style={[styles.btn, styles.btnStart, (selectedLabel === null || loading) && styles.btnDisabled]}
                  onPress={handleStartRecording}
                  disabled={selectedLabel === null || loading}
                >
                  <Play size={16} color="#FFF" fill="#FFF" />
                  <Text style={styles.btnText}>START RECORDING</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={[styles.btn, styles.btnStop, loading && styles.btnDisabled]}
                  onPress={handleStopRecording}
                  disabled={loading}
                >
                  <Square size={16} color="#FFF" fill="#FFF" />
                  <Text style={styles.btnText}>STOP</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={[styles.btn, styles.btnDownload, isRecording && styles.btnDisabled]}
                onPress={handleDownloadCSV}
                disabled={isRecording}
              >
                <Download size={16} color="#FFF" />
                <Text style={styles.btnText}>DOWNLOAD CSV</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.recStats}>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>Status: </Text>
                <View style={styles.statusRow}>
                  <View style={[styles.statusDotSmall, { backgroundColor: isRecording ? '#DC2626' : '#10B981' }]} />
                  <Text style={[styles.statValue, { color: isRecording ? '#DC2626' : '#10B981' }]}>
                    {isRecording ? 'RECORDING ON' : 'OFF (READY)'}
                  </Text>
                </View>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>Samples Collected: </Text>
                <Text style={styles.statValue}>{sampleCount}</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.subHeader}>
          <Text style={styles.subHeaderText}>
            Monitor real-time pressure distribution across all sensors.
          </Text>
        </View>

        <ScrollView
          contentContainerStyle={styles.grid}
          showsVerticalScrollIndicator={false}
        >
          {INITIAL_SENSORS.map(key => {
            const value = data[key] || 0;
            const status = getStatus(value);
            const anim = highlightAnims[key] || new Animated.Value(0);

            const cardHighlightStyle = {
              borderColor: anim.interpolate({
                inputRange: [0, 1],
                outputRange: ['rgba(148, 163, 184, 0.3)', status.color]
              }),
              backgroundColor: anim.interpolate({
                inputRange: [0, 1],
                outputRange: [theme.colors.card, 'rgba(59, 130, 246, 0.04)']
              })
            } as any;

            return (
              <Animated.View key={key} style={[styles.card, cardHighlightStyle]}>
                <View style={styles.cardHeader}>
                  <Text style={styles.sensorName}>{key.toUpperCase().replace('_', ' ')}</Text>
                  <View style={[styles.statusPill, { backgroundColor: `${status.color}20` }]}>
                    <View style={[styles.statusDot, { backgroundColor: status.color }]} />
                    <Text style={[styles.statusLabel, { color: status.color }]}>
                      {status.label}
                    </Text>
                  </View>
                </View>
                <Text style={styles.value}>{value}</Text>
                <Text style={styles.valueUnit}>analog units</Text>
              </Animated.View>
            );
          })}
        </ScrollView>

        <View style={styles.footer}>
          <Text style={styles.footerLabel}>Last Updated</Text>
          <Text style={styles.footerValue}>
            {lastUpdated ? lastUpdated.toLocaleTimeString() : '-'}
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0
  },
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.lg
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm
  },
  headerTitle: {
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.text.primary
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.5)'
  },
  liveDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#22C55E',
    marginRight: 6
  },
  liveText: {
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: theme.typography.fontWeights.semibold,
    color: '#16A34A'
  },
  controlPanel: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.sm
  },
  panelTitle: {
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: theme.typography.fontWeights.bold,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing.md,
    letterSpacing: 1
  },
  postureButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md
  },
  postureButton: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.inputBackground,
    borderWidth: 1,
    borderColor: 'transparent'
  },
  postureButtonActive: {
    backgroundColor: theme.colors.primaryLight,
    borderColor: theme.colors.primary
  },
  postureButtonDisabled: {
    opacity: 0.6
  },
  postureButtonText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.secondary,
    fontWeight: theme.typography.fontWeights.medium
  },
  postureButtonTextActive: {
    color: theme.colors.primary,
    fontWeight: theme.typography.fontWeights.bold
  },
  recordingSection: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.divider,
    paddingTop: theme.spacing.md
  },
  recStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md
  },
  recLabel: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.secondary
  },
  recValue: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.bold,
    color: theme.colors.primary
  },
  actionButtons: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md
  },
  btn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    gap: theme.spacing.xs
  },
  btnStart: {
    backgroundColor: theme.colors.primary
  },
  btnStop: {
    backgroundColor: theme.colors.error
  },
  btnDownload: {
    backgroundColor: theme.colors.info
  },
  btnDisabled: {
    opacity: 0.5
  },
  btnText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: theme.typography.fontWeights.bold
  },
  recStats: {
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  statLabel: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.text.tertiary
  },
  statValue: {
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: theme.typography.fontWeights.bold,
    color: theme.colors.text.primary
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  statusDotSmall: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 4
  },
  subHeader: {
    marginBottom: theme.spacing.md
  },
  subHeaderText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.secondary
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: theme.spacing.md,
    paddingBottom: theme.spacing.xl
  },
  card: {
    width: '47%',
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.3)',
    ...theme.shadows.sm
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm
  },
  sensorName: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.text.secondary
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    paddingHorizontal: theme.spacing.xs,
    paddingVertical: 2
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 4
  },
  statusLabel: {
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: theme.typography.fontWeights.medium
  },
  value: {
    fontSize: 28,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.text.primary,
    marginBottom: 2
  },
  valueUnit: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.text.tertiary
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(148, 163, 184, 0.3)',
    paddingVertical: theme.spacing.sm,
    marginTop: theme.spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  footerLabel: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.text.secondary
  },
  footerValue: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.primary,
    fontWeight: theme.typography.fontWeights.medium
  }
});
