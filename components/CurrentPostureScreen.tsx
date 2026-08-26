import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { ArrowLeft, CheckCircle2, Check, AlertCircle } from 'lucide-react-native';
import Svg, { Path, Line, Circle } from 'react-native-svg';
import io, { Socket } from 'socket.io-client';
import { API_URL } from '../config/api';

interface CurrentPostureScreenProps {
  onBack: () => void;
}

interface SensorData {
  fsr1: number;
  fsr2: number;
  fsr3: number;
  fsr4: number;
  fsr5: number;
  fsr6: number;
  fsr7: number;
  fsr8: number;
  fsr9: number;
  posture?: string;
}

export default function CurrentPostureScreen({ onBack }: CurrentPostureScreenProps) {
  const [sensorData, setSensorData] = useState<SensorData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const socketRef = useRef<Socket | null>(null);

  const socketUrl = React.useMemo(() => {
    try {
      const api = new URL(API_URL);
      return `${api.protocol}//${api.hostname}:5000`;
    } catch {
      return 'http://localhost:5000';
    }
  }, []);

  useEffect(() => {
    // Connect to Socket.io for real-time updates
    const socket = io(socketUrl, {
      transports: ['websocket'],
      reconnection: true
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('Connected to Socket.io for real-time posture');
      setError(null);
      setLoading(false);
    });

    socket.on('fsr-update', (data: any) => {
      console.log('Real-time update received:', data);
      setSensorData(prev => ({
        ...prev,
        ...data,
        // Ensure all FSR fields exist
        fsr1: data.fsr1 !== undefined ? data.fsr1 : prev?.fsr1 || 0,
        fsr2: data.fsr2 !== undefined ? data.fsr2 : prev?.fsr2 || 0,
        fsr3: data.fsr3 !== undefined ? data.fsr3 : prev?.fsr3 || 0,
        fsr4: data.fsr4 !== undefined ? data.fsr4 : prev?.fsr4 || 0,
        fsr5: data.fsr5 !== undefined ? data.fsr5 : prev?.fsr5 || 0,
        fsr6: data.fsr6 !== undefined ? data.fsr6 : prev?.fsr6 || 0,
        fsr7: data.fsr7 !== undefined ? data.fsr7 : prev?.fsr7 || 0,
        fsr8: data.fsr8 !== undefined ? data.fsr8 : prev?.fsr8 || 0,
        fsr9: data.fsr9 !== undefined ? data.fsr9 : prev?.fsr9 || 0,
      }));
    });

    socket.on('connect_error', (err) => {
      console.error('Socket Connection Error:', err);
      setError('Connection error. Retrying...');
    });

    // Fallback: Initial fetch to get last state
    const fetchInitial = async () => {
      try {
        const response = await fetch(`${API_URL}/sensor-data/latest`);
        const result = await response.json();
        if (result.success && result.data) {
          setSensorData(result.data);
        }
      } catch (err) {
        console.error('Initial fetch failed:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchInitial();

    return () => {
      socket.disconnect();
    };
  }, [socketUrl]);

  const getPostureColor = (posture?: string) => {
    if (!posture) return '#64748B'; // Default slate
    if (posture.includes('Ideal')) return '#16A34A'; // Green
    return '#EA580C'; // Orange for other postures
  };

  const getPostureIcon = (posture?: string) => {
    if (posture && posture.includes('Ideal')) return <CheckCircle2 size={32} color="#16A34A" strokeWidth={2.5} />;
    return <AlertCircle size={32} color="#EA580C" strokeWidth={2.5} />;
  };

  const calculateGaugeOffset = (posture?: string) => {
    // 251.2 is full circumference. Dashoffset 0 is full green, 251.2 is empty.
    // Ideal = full green (offset 0), Others = half/warning (offset 125)
    if (posture && posture.includes('Ideal')) return 0;
    return 125;
  };

  const calculateNeedleAngle = (posture?: string) => {
    // Base rotation for needle
    if (!posture) return 0;
    if (posture.includes('Ideal')) return 0;
    if (posture.includes('Left')) return -45;
    if (posture.includes('Right')) return 45;
    if (posture.includes('Forward')) return -30;
    if (posture.includes('Backward')) return 30;
    return 0;
  };

  const isIdeal = sensorData?.posture?.includes('Ideal');
  const postureLabel = sensorData?.posture || 'Searching...';

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <ArrowLeft size={20} color="#0F172A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Current Posture</Text>
      </View>

      {/* Main Content */}
      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        {/* Posture Status Card */}
        <View style={styles.card}>
          {loading ? (
            <ActivityIndicator size="large" color="#2563EB" style={{ marginVertical: 40 }} />
          ) : (
            <>
              {/* Status Icon */}
              <View style={styles.iconContainer}>
                <View style={[styles.statusIconCircle, { backgroundColor: isIdeal ? '#F0FDF4' : '#FFF7ED' }]}>
                  {getPostureIcon(sensorData?.posture)}
                </View>
              </View>

              {/* Title and Subtitle */}
              <View style={styles.textContainer}>
                <Text style={[styles.title, { color: getPostureColor(sensorData?.posture) }]}>
                  {postureLabel}
                </Text>
                <Text style={styles.subtitle}>
                  {isIdeal ? 'Your posture is excellent! Keep it up.' : 'Try adjusting your sitting position.'}
                </Text>
              </View>

              {/* Gauge */}
              <View style={styles.gaugeContainer}>
                <Svg width="180" height="90" viewBox="0 0 180 90" style={styles.svg}>
                  {/* Background arc */}
                  <Path
                    d="M 10 85 A 80 80 0 0 1 170 85"
                    fill="none"
                    stroke="#E5E7EB"
                    strokeWidth="12"
                    strokeLinecap="round"
                  />
                  {/* Status arc */}
                  <Path
                    d="M 10 85 A 80 80 0 0 1 170 85"
                    fill="none"
                    stroke={getPostureColor(sensorData?.posture)}
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray="251.2"
                    strokeDashoffset={calculateGaugeOffset(sensorData?.posture)}
                  />
                  {/* Needle - dynamically rotated */}
                  <Line
                    x1="90"
                    y1="85"
                    x2="90"
                    y2="20"
                    stroke="#334155"
                    strokeWidth="3"
                    strokeLinecap="round"
                    transform={`rotate(${calculateNeedleAngle(sensorData?.posture)}, 90, 85)`}
                  />
                  {/* Center dot */}
                  <Circle cx="90" cy="85" r="5" fill="#334155" />
                </Svg>
              </View>
            </>
          )}
        </View>

        {/* Real-time Sensor Values */}
        <View style={styles.sensorsGrid}>
          <Text style={styles.gridTitle}>Sensor Values (FSR)</Text>
          <View style={styles.grid}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
              <View key={num} style={styles.sensorItem}>
                <Text style={styles.sensorLabel}>FSR{num}</Text>
                <Text style={styles.sensorValue}>
                  {sensorData ? (sensorData as any)[`fsr${num}`] || 0 : '-'}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Posture Tips */}
        <View style={[styles.tipsContainer, { backgroundColor: isIdeal ? '#F0FDF4' : '#F8FAFC' }]}>
          <Text style={styles.tipsTitle}>Posture Tips</Text>
          
          <View style={styles.tipItem}>
            <View style={[styles.tipIcon, { backgroundColor: isIdeal ? '#16A34A' : '#64748B' }]}>
              <Check size={14} color="#FFFFFF" strokeWidth={3} />
            </View>
            <Text style={styles.tipText}>Keep your shoulders back and relaxed</Text>
          </View>

          <View style={styles.tipItem}>
            <View style={[styles.tipIcon, { backgroundColor: isIdeal ? '#16A34A' : '#64748B' }]}>
              <Check size={14} color="#FFFFFF" strokeWidth={3} />
            </View>
            <Text style={styles.tipText}>Maintain neutral spine alignment</Text>
          </View>
        </View>

        {/* Monitoring Status */}
        <View style={styles.statusContainer}>
          <View style={[styles.statusDot, { backgroundColor: error ? '#EF4444' : '#22C55E' }]} />
          <Text style={styles.statusText}>
            {error ? error : 'Monitoring in real-time (1s refresh)'}
          </Text>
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
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    gap: 12,
  },
  backButton: {
    padding: 4,
    borderRadius: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0F172A',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 80,
    gap: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  statusIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
  },
  gaugeContainer: {
    height: 128,
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginBottom: 8,
  },
  svg: {
    overflow: 'visible',
  },
  sensorsGrid: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  gridTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sensorItem: {
    width: '31%',
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  sensorLabel: {
    fontSize: 11,
    color: '#64748B',
    marginBottom: 4,
  },
  sensorValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
  },
  tipsContainer: {
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  tipsTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 4,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  tipIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  tipText: {
    fontSize: 14,
    color: '#0F172A',
    flex: 1,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 13,
    color: '#64748B',
  },
});

