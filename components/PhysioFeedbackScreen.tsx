import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Platform, StatusBar, ActivityIndicator, Alert, DimensionValue } from 'react-native';
import { ArrowLeft, Star, Award, TrendingUp, User } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiClient } from '../services/apiClient';

interface PhysioFeedbackScreenProps {
  onBack: () => void;
}

interface Feedback {
  _id: string;
  userId: {
    name: string;
    email: string;
  };
  rating: number;
  message: string;
  createdAt: string;
}

export default function PhysioFeedbackScreen({ onBack }: PhysioFeedbackScreenProps) {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    averageRating: 0,
    totalReviews: 0,
    distribution: {
      5: 0,
      4: 0,
      3: 0,
      2: 0,
      1: 0
    }
  });

  const fetchFeedback = async () => {
    try {
      setLoading(true);
      const data = await apiClient.get('/feedback/physio');
      setFeedbacks(data);
      
      // Calculate stats
      if (data.length > 0) {
        const total = data.length;
        const sum = data.reduce((acc: number, curr: Feedback) => acc + curr.rating, 0);
        const avg = (sum / total).toFixed(1);
        
        const dist = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
        data.forEach((f: Feedback) => {
          const r = Math.round(f.rating) as keyof typeof dist;
          if (dist[r] !== undefined) dist[r]++;
        });

        setStats({
          averageRating: parseFloat(avg),
          totalReviews: total,
          distribution: dist
        });
      }
    } catch (error: any) {
      console.error('Error fetching feedback:', error);
      Alert.alert('Error', 'Failed to load feedback');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedback();
  }, []);

  const renderStars = (rating: number) => {
    return [...Array(5)].map((_, index) => (
      <Star
        key={index}
        size={14}
        color={index < rating ? "#EAB308" : "#E2E8F0"}
        fill={index < rating ? "#EAB308" : "none"}
      />
    ));
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#16A34A" />
          <Text style={styles.loadingText}>Loading feedback...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const getPercentage = (count: number): string => {
    if (stats.totalReviews === 0) return '0%';
    return `${Math.round((count / stats.totalReviews) * 100)}%`;
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <ArrowLeft size={24} color="#0F172A" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Patient Feedback</Text>
          <Text style={styles.headerSubtitle}>Reviews & Ratings</Text>
        </View>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        {/* Rating Overview */}
        <View style={styles.overviewCard}>
          <View style={styles.overviewHeader}>
            <View>
              <Text style={styles.ratingValue}>{stats.averageRating}</Text>
              <View style={styles.starsContainer}>
                {renderStars(Math.round(stats.averageRating))}
              </View>
              <Text style={styles.totalReviews}>{stats.totalReviews} Reviews</Text>
            </View>
            <View style={styles.badgeContainer}>
              <Award size={32} color="#16A34A" />
            </View>
          </View>
          
          <View style={styles.statsRow}>
            {[5, 4, 3].map((star) => (
              <View key={star} style={styles.statItem}>
                <Text style={styles.statLabel}>{star} Stars</Text>
                <View style={styles.progressBarBg}>
                  <View style={[styles.progressBarFill, { width: getPercentage(stats.distribution[star as keyof typeof stats.distribution]) as DimensionValue }]} />
                </View>
                <Text style={styles.statCount}>{getPercentage(stats.distribution[star as keyof typeof stats.distribution])}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Feedback List */}
        <View style={styles.listContainer}>
          <Text style={styles.sectionTitle}>Recent Reviews</Text>
          
          {feedbacks.length === 0 ? (
            <View style={styles.emptyState}>
              <User size={48} color="#CBD5E1" />
              <Text style={styles.emptyText}>No real reviews yet</Text>
            </View>
          ) : (
            feedbacks.map((feedback) => (
              <View key={feedback._id} style={styles.feedbackCard}>
                <View style={styles.feedbackHeader}>
                  <View style={styles.userInfo}>
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>
                        {feedback.userId?.name ? feedback.userId.name.split(' ').map(n => n[0]).join('').toUpperCase() : '??'}
                      </Text>
                    </View>
                    <View>
                      <Text style={styles.userName}>{feedback.userId?.name || 'Anonymous'}</Text>
                      <Text style={styles.appointmentType}>Patient Review</Text>
                    </View>
                  </View>
                  <Text style={styles.dateText}>{new Date(feedback.createdAt).toLocaleDateString()}</Text>
                </View>
                
                <View style={styles.ratingContainer}>
                  {renderStars(feedback.rating)}
                </View>
                
                <Text style={styles.commentText}>{feedback.message}</Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 14,
    color: '#64748B',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  backButton: {
    marginRight: 16,
    padding: 4,
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0F172A',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#64748B',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    gap: 20,
  },
  overviewCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#64748B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  overviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  ratingValue: {
    fontSize: 48,
    fontWeight: '700',
    color: '#0F172A',
    lineHeight: 56,
  },
  starsContainer: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: 4,
  },
  totalReviews: {
    fontSize: 14,
    color: '#64748B',
  },
  badgeContainer: {
    width: 64,
    height: 64,
    backgroundColor: '#DCFCE7',
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsRow: {
    gap: 12,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  statLabel: {
    width: 48,
    fontSize: 13,
    fontWeight: '500',
    color: '#64748B',
  },
  progressBarBg: {
    flex: 1,
    height: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#16A34A',
    borderRadius: 4,
  },
  statCount: {
    width: 32,
    fontSize: 13,
    color: '#64748B',
    textAlign: 'right',
  },
  listContainer: {
    gap: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0F172A',
  },
  feedbackCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  feedbackHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  userInfo: {
    flexDirection: 'row',
    gap: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#64748B',
  },
  userName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
  },
  appointmentType: {
    fontSize: 12,
    color: '#64748B',
  },
  dateText: {
    fontSize: 12,
    color: '#94A3B8',
  },
  ratingContainer: {
    flexDirection: 'row',
    gap: 2,
    marginBottom: 8,
  },
  commentText: {
    fontSize: 14,
    color: '#334155',
    lineHeight: 20,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    gap: 12,
  },
  emptyText: {
    fontSize: 14,
    color: '#94A3B8',
  },
});
