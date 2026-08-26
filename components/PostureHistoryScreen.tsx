import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, SafeAreaView, ActivityIndicator } from 'react-native';
import { ArrowLeft } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL, TOKEN_KEY } from '../config/api';
import { useSocket } from '../context/SocketContext';

interface PostureSession {
  _id: string;
  postureScore: number;
  duration: number;
  status: 'good' | 'bad';
  createdAt: string;
}

interface PostureHistoryScreenProps {
  onBack: () => void;
}

export default function PostureHistoryScreen({ onBack }: PostureHistoryScreenProps) {
  const { socket } = useSocket();
  const [loading, setLoading] = useState(true);
  const [sessions, setSessions] = useState<PostureSession[]>([]);
  const maxScore = 100;
  const chartHeight = 200;
  
  // Fetch posture history
  const fetchHistory = async () => {
    try {
      const token = await AsyncStorage.getItem(TOKEN_KEY);
      if (!token) {
        setLoading(false);
        return;
      }

      const response = await fetch(`${API_URL}/posture/history`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      if (response.ok) {
        const result = await response.json();
        if (result.success && result.data) {
          setSessions(result.data);
        }
      }
    } catch (error) {
      console.error('Error fetching posture history:', error);
    } finally {
      setLoading(false);
    }
  };

  // Generate timeline data for the chart (group by hour)
  const getTimelineData = () => {
    if (sessions.length === 0) {
      // Return dummy data if no sessions
      return Array.from({ length: 10 }, (_, i) => ({
        time: `${8 + i}:00`,
        score: Math.floor(Math.random() * 30) + 70
      }));
    }

    // Group sessions by hour
    const hourlyData = sessions.reduce((acc, session) => {
      const date = new Date(session.createdAt);
      const hour = date.getHours();
      if (!acc[hour]) {
        acc[hour] = [];
      }
      acc[hour].push(session.postureScore);
      return acc;
    }, {} as Record<number, number[]>);

    // Calculate average score per hour and format for chart
    return Object.entries(hourlyData)
      .map(([hour, scores]) => ({
        time: `${hour}:00`,
        score: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
      }))
      .slice(0, 10);
  };

  // Calculate stats from sessions
  const getStats = () => {
    if (sessions.length === 0) {
      return { average: 75, best: 90, worst: 65 };
    }

    const scores = sessions.map(s => s.postureScore);
    const average = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    const best = Math.max(...scores);
    const worst = Math.min(...scores);
    return { average, best, worst };
  };

  const stats = getStats();
  const timelineData = getTimelineData();
  
  // Get today's date as a formatted string
  const formatToday = (date: Date) => {
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
  };

  // Generate events from sessions
  const getEvents = () => {
    if (sessions.length === 0) {
      return [
        { id: 1, title: 'Good posture streak', time: '12:00 - 13:30', score: '+15', color: '#16A34A' },
        { id: 2, title: 'Posture alert triggered', time: '14:15', score: '-10', color: '#DC2626' },
        { id: 3, title: 'Exercise completed', time: '16:00', score: '+5', color: '#2563EB' }
      ];
    }
    const events = [];
    // Add events based on sessions
    for (let i = 0; i < Math.min(sessions.length, 3); i++) {
      const session = sessions[i];
      const date = new Date(session.createdAt);
      const time = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      events.push({
        id: i,
        title: session.status === 'good' ? 'Good posture session' : 'Bad posture detected',
        time,
        score: session.status === 'good' ? '+15' : '-10',
        color: session.status === 'good' ? '#16A34A' : '#DC2626'
      });
    }
    return events;
  };

  const events = getEvents();

  // Fetch data on component mount
  useEffect(() => {
    fetchHistory();
  }, []);

  // Listen for new posture session events
  useEffect(() => {
    if (socket) {
      const handleNewPostureSession = (newSession: PostureSession) => {
        // Add new session to the top of the list
        setSessions(prev => [newSession, ...prev]);
      };
      
      socket.on('new-posture-session', handleNewPostureSession);
      
      return () => {
        socket.off('new-posture-session', handleNewPostureSession);
      };
    }
  }, [socket]);

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8B5CF6" />
          <Text style={styles.loadingText}>Loading history...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <ArrowLeft size={24} color="#1E293B" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Posture History</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
          {/* Selected Date Card */}
          <View style={styles.card}>
            <Text style={styles.cardLabel}>Selected Date</Text>
            <Text style={styles.cardValue}>Today - {formatToday(new Date())}</Text>
          </View>

          {/* Timeline Chart */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Today's Timeline</Text>
            <View style={styles.chartContainer}>
              <View style={styles.chartContent}>
                {timelineData.map((item, index) => (
                  <View key={index} style={styles.barContainer}>
                    <View style={styles.barWrapper}>
                      <View
                        style={[
                          styles.bar,
                          {
                            height: (item.score / maxScore) * 150,
                            backgroundColor: '#8B5CF6'
                          }
                        ]}
                      />
                    </View>
                    <Text style={styles.barLabel}>{item.time}</Text>
                  </View>
                ))}
              </View>
              {/* Grid Lines */}
              <View style={[styles.gridLine, { bottom: 0 }]} />
              <View style={[styles.gridLine, { bottom: 37.5 }]} />
              <View style={[styles.gridLine, { bottom: 75 }]} />
              <View style={[styles.gridLine, { bottom: 112.5 }]} />
              <View style={[styles.gridLine, { bottom: 150 }]} />
            </View>
          </View>

          {/* Stats Cards */}
          <View style={styles.statsGrid}>
            <View style={styles.statsCard}>
              <Text style={styles.statsLabel}>Average</Text>
              <Text style={[styles.statsValue, { color: '#8B5CF6' }]}>{stats.average}%</Text>
            </View>
            <View style={styles.statsCard}>
              <Text style={styles.statsLabel}>Best</Text>
              <Text style={[styles.statsValue, { color: '#16A34A' }]}>{stats.best}%</Text>
            </View>
            <View style={styles.statsCard}>
              <Text style={styles.statsLabel}>Worst</Text>
              <Text style={[styles.statsValue, { color: '#DC2626' }]}>{stats.worst}%</Text>
            </View>
          </View>

          {/* Notable Events */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Notable Events</Text>

            <View style={styles.eventsList}>
              {events.map((event, index) => (
                <React.Fragment key={event.id}>
                  <View style={styles.eventItem}>
                    <View>
                      <Text style={styles.eventTitle}>{event.title}</Text>
                      <Text style={styles.eventTime}>{event.time}</Text>
                    </View>
                    <View style={[styles.scoreBadge, { backgroundColor: `${event.color}15` }]}>
                      <Text style={[styles.scoreText, { color: event.color }]}>{event.score}</Text>
                    </View>
                  </View>
                  {index < events.length - 1 && <View style={styles.divider} />}
                </React.Fragment>
              ))}
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#64748B',
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1E293B',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  cardLabel: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 4,
  },
  cardValue: {
    fontSize: 15,
    fontWeight: '500',
    color: '#1E293B',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 16,
  },
  chartContainer: {
    height: 200,
    justifyContent: 'flex-end',
    position: 'relative',
    paddingBottom: 20,
  },
  chartContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 150,
    zIndex: 10,
  },
  barContainer: {
    alignItems: 'center',
    width: 20,
  },
  barWrapper: {
    height: 150,
    justifyContent: 'flex-end',
  },
  bar: {
    width: 8,
    borderRadius: 4,
  },
  barLabel: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 8,
    transform: [{ rotate: '-45deg' }],
    width: 30,
    textAlign: 'center',
  },
  gridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: '#E5E7EB',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statsCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  statsLabel: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 4,
  },
  statsValue: {
    fontSize: 20,
    fontWeight: '600',
  },
  eventsList: {
    gap: 12,
  },
  eventItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  eventTitle: {
    fontSize: 14,
    color: '#0F172A',
    marginBottom: 2,
  },
  eventTime: {
    fontSize: 13,
    color: '#64748B',
  },
  scoreBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  scoreText: {
    fontSize: 13,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
  },
});
