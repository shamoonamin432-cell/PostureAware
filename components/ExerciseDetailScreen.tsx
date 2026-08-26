import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Platform, StatusBar, ActivityIndicator, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, Award, CheckCircle2, Info, Star, AlertCircle, ExternalLink } from 'lucide-react-native';
import { theme } from '../theme';

// Conditionally import YoutubePlayer only on native platforms
let YoutubePlayer: any = null;
if (Platform.OS !== 'web') {
  YoutubePlayer = require('react-native-youtube-iframe').default;
}

interface ExerciseDetailScreenProps {
  exercise: {
    id: string;
    title: string;
    type: string;
    focus: string;
    difficulty: string;
    bodyPart: string;
    therapist: string;
    videoId?: string;
    videoUrl?: string;
    instructions: string[];
    benefits: string[];
    frequency?: string;
  };
  onBack: () => void;
  isCompleted: boolean;
  onMarkAsDone: () => void;
}

export default function ExerciseDetailScreen({ exercise, onBack, isCompleted, onMarkAsDone }: ExerciseDetailScreenProps) {
  const [playing, setPlaying] = useState(true); // Set to true for auto-play
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const onStateChange = useCallback((state: string) => {
    if (state === 'ended') {
      setPlaying(false);
      if (!isCompleted) {
        onMarkAsDone();
      }
    }
  }, [isCompleted, onMarkAsDone]);

  const onReady = useCallback(() => {
    setLoading(false);
    setError(false);
  }, []);

  const onError = useCallback((error: string) => {
    setLoading(false);
    setError(true);
    console.error('YouTube Player Error:', error);
  }, []);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF" />
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backButton} activeOpacity={0.7}>
            <ChevronLeft size={24} color={theme.colors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>{exercise.title}</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {/* Video Section (only if videoId or videoUrl exists) */}
          {(exercise.videoId || exercise.videoUrl) && (
            <View style={styles.videoContainer}>
              {exercise.videoUrl || Platform.OS === 'web' ? (
                <TouchableOpacity 
                  style={styles.webVideoButton}
                  onPress={() => Linking.openURL(exercise.videoUrl || `https://www.youtube.com/watch?v=${exercise.videoId}`)}
                >
                  <ExternalLink size={40} color={theme.colors.primary} />
                  <Text style={styles.webVideoButtonText}>Watch on YouTube</Text>
                </TouchableOpacity>
              ) : (
                <>
                  {loading && !error && (
                    <View style={styles.videoOverlay}>
                      <ActivityIndicator size="large" color={theme.colors.primary} />
                      <Text style={styles.loadingText}>Loading Video...</Text>
                    </View>
                  )}
                  {error && (
                    <View style={styles.videoOverlay}>
                      <AlertCircle size={40} color={theme.colors.danger} />
                      <Text style={styles.errorText}>Failed to load video</Text>
                      <TouchableOpacity 
                        style={styles.retryButton} 
                        onPress={() => {
                          setError(false);
                          setLoading(true);
                        }}
                      >
                        <Text style={styles.retryText}>Retry</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                  {YoutubePlayer && exercise.videoId && (
                    <YoutubePlayer
                      height={220}
                      play={playing}
                      videoId={exercise.videoId}
                      onChangeState={onStateChange}
                      onReady={onReady}
                      onError={onError}
                      initialPlayerParams={{
                        controls: true,
                        modestbranding: true,
                        rel: false,
                        preventFullScreen: false,
                      }}
                    />
                  )}
                  {!exercise.videoId && exercise.videoUrl && (
                    <TouchableOpacity 
                      style={styles.webVideoButton}
                      onPress={() => Linking.openURL(exercise.videoUrl)}
                    >
                      <ExternalLink size={40} color={theme.colors.primary} />
                      <Text style={styles.webVideoButtonText}>Watch on YouTube</Text>
                    </TouchableOpacity>
                  )}
                </>
              )}
            </View>
          )}

          {/* Exercise Info */}
          <View style={styles.infoSection}>
            <Text style={styles.title}>{exercise.title}</Text>
            
            <View style={styles.metaRow}>
              <View style={styles.metaItem}>
                <View style={styles.typeBadgeDetail}>
                  <Text style={styles.typeBadgeTextDetail}>{exercise.type}</Text>
                </View>
              </View>
              <View style={styles.metaDivider} />
              <View style={styles.metaItem}>
                <View style={styles.certifiedBadge}>
                  <Award size={12} color="#FFF" />
                  <Text style={styles.certifiedText}>Certified</Text>
                </View>
                <Text style={styles.metaText}>{exercise.therapist}</Text>
              </View>
            </View>

            {/* Difficulty & Tags */}
            <View style={styles.badgeRow}>
               <View style={[styles.badge, { backgroundColor: theme.colors.success + '15' }]}>
                  <View style={[styles.badgeDot, { backgroundColor: theme.colors.success }]} />
                  <Text style={[styles.badgeText, { color: theme.colors.success }]}>{exercise.difficulty}</Text>
               </View>
               <View style={styles.focusTagDetail}>
                  <Text style={styles.focusTagTextDetail}>{exercise.focus}</Text>
               </View>
               <View style={styles.tag}>
                  <Text style={styles.tagText}>{exercise.bodyPart}</Text>
               </View>
            </View>
          </View>

          {/* Instructions */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Info size={20} color={theme.colors.text.primary} />
              <Text style={styles.sectionTitle}>Instructions</Text>
            </View>
            <View style={styles.card}>
              {exercise.instructions.map((step, index) => (
                <View key={index} style={styles.stepRow}>
                  <View style={styles.stepNumber}>
                    <Text style={styles.stepNumberText}>{index + 1}</Text>
                  </View>
                  <Text style={styles.stepText}>{step}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Frequency */}
          {exercise.frequency && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Award size={20} color={theme.colors.text.primary} />
                <Text style={styles.sectionTitle}>Recommended Frequency</Text>
              </View>
              <View style={styles.card}>
                <Text style={styles.frequencyText}>{exercise.frequency}</Text>
              </View>
            </View>
          )}

          {/* Benefits */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Star size={20} color={theme.colors.text.primary} />
              <Text style={styles.sectionTitle}>Benefits</Text>
            </View>
            <View style={styles.card}>
              {exercise.benefits.map((benefit, index) => (
                <View key={index} style={styles.benefitRow}>
                  <CheckCircle2 size={16} color={theme.colors.success} />
                  <Text style={styles.benefitText}>{benefit}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity 
              style={[styles.btnComplete, isCompleted && styles.btnUndo]} 
              onPress={onMarkAsDone}
              activeOpacity={0.8}
            >
              <CheckCircle2 size={20} color={isCompleted ? theme.colors.danger : theme.colors.primary} />
              <Text style={[styles.btnCompleteText, isCompleted && styles.btnUndoText]}>
                {isCompleted ? 'Remove' : 'Mark as Done'}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  container: {
    flex: 1,
  },
  header: {
    height: 70,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: theme.colors.card,
    zIndex: 999,
    elevation: 5,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      },
      android: {
        // elevation already handled
      },
    }),
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1F5F9',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.text.primary,
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 10,
  },
  scrollContent: {
    paddingBottom: 60,
  },
  videoContainer: {
    width: '100%',
    backgroundColor: '#000',
    aspectRatio: 16 / 9,
    position: 'relative',
  },
  webVideoButton: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1F5F9',
    gap: 12,
  },
  webVideoButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  videoOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 5,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.secondary,
  },
  errorText: {
    marginTop: 12,
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.danger,
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
  },
  infoSection: {
    padding: 20,
    backgroundColor: theme.colors.card,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    ...theme.shadows.sm,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: theme.colors.text.primary,
    marginBottom: 16,
    letterSpacing: -0.5,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metaText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.secondary,
  },
  typeBadgeDetail: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  typeBadgeTextDetail: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
  },
  certifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    gap: 4,
  },
  certifiedText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  metaDivider: {
    width: 1,
    height: 14,
    backgroundColor: theme.colors.border,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    gap: 6,
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  tag: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.secondary,
  },
  focusTagDetail: {
    backgroundColor: theme.colors.primary + '15',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  focusTagTextDetail: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.primary,
  },
  actionButtons: {
    padding: 20,
    gap: 12,
  },
  btnComplete: {
    backgroundColor: '#FFF',
    height: 60,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    borderWidth: 2,
    borderColor: theme.colors.primary,
    ...theme.shadows.sm,
  },
  btnUndo: {
    backgroundColor: theme.colors.danger + '10',
    borderColor: theme.colors.danger,
  },
  btnCompleteText: {
    color: theme.colors.primary,
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  btnUndoText: {
    color: theme.colors.danger,
  },
  section: {
    paddingHorizontal: 20,
    marginTop: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.text.primary,
  },
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: 20,
    padding: 20,
    ...theme.shadows.sm,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  stepRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: theme.colors.primaryLight + '30',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  stepText: {
    flex: 1,
    fontSize: 14,
    color: theme.colors.text.secondary,
    lineHeight: 22,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  benefitText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    fontWeight: '500',
  },
  frequencyText: {
    fontSize: 16,
    color: theme.colors.primary,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 24,
  },
});
