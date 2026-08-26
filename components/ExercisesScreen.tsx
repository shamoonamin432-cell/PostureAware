import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, Platform, StatusBar, Modal, Alert, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, Play, Award, Info, CheckCircle2, CheckCircle } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { theme } from '../theme';
import ExerciseDetailScreen from './ExerciseDetailScreen';

interface ExercisesScreenProps {
  onBack: () => void;
}

const STORAGE_KEY = '@exercise_progress';
const DAILY_GOAL = 3;

const exercises = [
  { 
    id: '1', 
    title: 'Bird-Dog Exercise', 
    type: 'Strengthening',
    focus: 'Core Stability',
    difficulty: 'Beginner', 
    bodyPart: 'Core & Spine', 
    therapist: 'Hospital for Special Surgery',
    videoId: 'xo7Qpb_NTKE',
    videoUrl: 'https://youtu.be/xo7Qpb_NTKE',
    thumbnail: 'https://img.youtube.com/vi/xo7Qpb_NTKE/hqdefault.jpg',
    instructions: ['Start on all fours with hands under shoulders and knees under hips', 'Extend your right arm forward and left leg back, keeping them straight', 'Hold for 3-5 seconds, then return to start', 'Repeat with left arm and right leg', 'Do 3 sets of 10 reps on each side'],
    benefits: ['Improves core stability', 'Enhances spinal control', 'Helps with posture correction', 'Supports lower back health'],
    frequency: '3-5 times per week'
  },
  { 
    id: '2', 
    title: 'Glute Bridge', 
    type: 'Strengthening',
    focus: 'Glutes & Lower Back',
    difficulty: 'Beginner', 
    bodyPart: 'Glutes & Hips', 
    therapist: 'Ask Doctor Jo',
    videoId: 'ytvP0oUDKYw',
    videoUrl: 'https://youtu.be/ytvP0oUDKYw',
    thumbnail: 'https://img.youtube.com/vi/ytvP0oUDKYw/hqdefault.jpg',
    instructions: ['Lie on your back with knees bent and feet flat on floor', 'Place arms by your sides with palms down', 'Lift your hips off the floor, squeezing glutes tightly', 'Hold for 2 seconds, then lower slowly', 'Do 3 sets of 12 reps'],
    benefits: ['Strengthens glute muscles', 'Reduces stress on lumbar spine', 'Improves hip stability', 'Helps with anterior pelvic tilt'],
    frequency: '3-5 times per week'
  },
  { 
    id: '3', 
    title: 'Forearm Plank', 
    type: 'Core',
    focus: 'Posture Maintenance',
    difficulty: 'Intermediate', 
    bodyPart: 'Full Core', 
    therapist: 'Hospital for Special Surgery',
    videoId: '3QZlgJ40LfU',
    videoUrl: 'https://youtu.be/3QZlgJ40LfU',
    thumbnail: 'https://img.youtube.com/vi/3QZlgJ40LfU/hqdefault.jpg',
    instructions: ['Start on forearms and toes, keeping body in a straight line', 'Engage your core muscles', 'Hold for 20-30 seconds initially, build up to 60 seconds', 'Keep your hips in line with your shoulders and ankles', 'Do 3 sets'],
    benefits: ['Builds overall core strength', 'Improves posture maintenance', 'Enhances shoulder stability', 'Helps with spinal alignment'],
    frequency: '3-5 times per week'
  },
  { 
    id: '4', 
    title: 'Side Plank', 
    type: 'Strengthening',
    focus: 'Lateral Core Stability',
    difficulty: 'Intermediate', 
    bodyPart: 'Obliques & Hips', 
    therapist: 'Hospital for Special Surgery',
    videoId: 'E5U7Nv3cd_E',
    videoUrl: 'https://youtu.be/E5U7Nv3cd_E',
    thumbnail: 'https://img.youtube.com/vi/E5U7Nv3cd_E/hqdefault.jpg',
    instructions: ['Lie on your side with elbow under shoulder', 'Lift hips off floor, keeping body in straight line', 'Hold for 15-20 seconds on each side', 'Keep your top hip stacked over bottom hip', 'Do 3 sets on each side'],
    benefits: ['Improves lateral core stability', 'Enhances spinal alignment', 'Strengthens obliques and hip abductors', 'Reduces side-to-side imbalances'],
    frequency: '3-5 times per week'
  },
  { 
    id: '5', 
    title: 'Dead Bug', 
    type: 'Core',
    focus: 'Deep Core Activation',
    difficulty: 'Beginner', 
    bodyPart: 'Deep Core', 
    therapist: 'Ask Doctor Jo',
    videoId: 'JjUqDs50wpg',
    videoUrl: 'https://youtu.be/JjUqDs50wpg',
    thumbnail: 'https://img.youtube.com/vi/JjUqDs50wpg/hqdefault.jpg',
    instructions: ['Lie on your back with arms up and knees bent at 90 degrees', 'Lower your right arm back and left leg forward simultaneously', 'Keep your lower back pressed to the floor', 'Return to start and switch sides', 'Do 3 sets of 10 reps each side'],
    benefits: ['Activates deep abdominal muscles', 'Improves trunk stability', 'Helps with spinal control', 'Reduces risk of lower back strain'],
    frequency: '3-5 times per week'
  },
  { 
    id: '6', 
    title: 'Half-Kneeling Hip Flexor Stretch', 
    type: 'Stretch',
    focus: 'Hip Flexors',
    difficulty: 'Beginner', 
    bodyPart: 'Hips', 
    therapist: 'Bob & Brad',
    videoId: 'q4B2hwUxILM',
    videoUrl: 'https://youtu.be/q4B2hwUxILM',
    thumbnail: 'https://img.youtube.com/vi/q4B2hwUxILM/hqdefault.jpg',
    instructions: ['Start in a half-kneeling position with back knee on floor', 'Tilt your pelvis slightly backward', 'Lean forward slightly until you feel a stretch in front of back hip', 'Hold for 30 seconds on each side', 'Keep your torso upright'],
    benefits: ['Reduces tightness in hip flexors from prolonged sitting', 'Improves hip mobility', 'Helps with anterior pelvic tilt correction', 'Enhances standing posture'],
    frequency: '3-5 times per week'
  },
  { 
    id: '7', 
    title: 'Child Pose Stretch', 
    type: 'Stretch',
    focus: 'Back Relaxation',
    difficulty: 'Beginner', 
    bodyPart: 'Lower Back', 
    therapist: 'Ask Doctor Jo',
    videoId: 'X-OGH5-gLUs',
    videoUrl: 'https://youtu.be/X-OGH5-gLUs',
    thumbnail: 'https://img.youtube.com/vi/X-OGH5-gLUs/hqdefault.jpg',
    instructions: ['Kneel on floor with knees wide and big toes touching', 'Sit back onto your heels and fold forward', 'Stretch arms forward or rest them alongside body', 'Hold for 30-60 seconds, breathing deeply', 'Let your shoulders relax'],
    benefits: ['Relaxes lower back muscles', 'Improves spinal flexibility', 'Provides gentle spinal decompression', 'Helps with stress relief'],
    frequency: '3-5 times per week'
  },
  { 
    id: '8', 
    title: 'Supine Lumbar Twist', 
    type: 'Stretch',
    focus: 'Lumbar Mobility',
    difficulty: 'Beginner', 
    bodyPart: 'Lower Back', 
    therapist: 'Bob & Brad',
    videoId: 'LIVJZZyZ2qM',
    videoUrl: 'https://youtu.be/LIVJZZyZ2qM',
    thumbnail: 'https://img.youtube.com/vi/LIVJZZyZ2qM/hqdefault.jpg',
    instructions: ['Lie on your back with knees bent and feet flat', 'Let knees fall gently to one side, keeping shoulders on floor', 'Hold for 20-30 seconds on each side', 'Breathe deeply during the stretch', 'Start gently, don\'t force it'],
    benefits: ['Improves lumbar spinal mobility', 'Reduces lower back stiffness', 'Enhances spinal rotation', 'Relieves tension in quadratus lumborum'],
    frequency: '3-5 times per week'
  },
  { 
    id: '9', 
    title: 'Seated Cat-Cow Stretch', 
    type: 'Stretch',
    focus: 'Spinal Mobility',
    difficulty: 'Beginner', 
    bodyPart: 'Full Spine', 
    therapist: 'Physical Therapy',
    videoId: 'Nzy6_F9s6QI',
    videoUrl: 'https://youtu.be/Nzy6_F9s6QI',
    thumbnail: 'https://img.youtube.com/vi/Nzy6_F9s6QI/hqdefault.jpg',
    instructions: ['Sit upright on the edge of a sturdy chair', 'For Cat Pose: Round your spine, tuck chin to chest, and pull navel toward spine', 'For Cow Pose: Arch your back, lift chest and chin, and let shoulders fall back', 'Flow slowly between the two poses', 'Do 5-10 repetitions'],
    benefits: ['Improves spinal mobility during work/study', 'Reduces stiffness from prolonged sitting', 'Increases circulation to spinal muscles', 'Helps maintain spinal health'],
    frequency: '3-5 times per week'
  },
  { 
    id: '10', 
    title: 'Standing Hamstring Stretch', 
    type: 'Stretch',
    focus: 'Hamstring Flexibility',
    difficulty: 'Beginner', 
    bodyPart: 'Hamstrings', 
    therapist: 'Hospital for Special Surgery',
    videoId: 'WjY16WnNkL4',
    videoUrl: 'https://youtu.be/WjY16WnNkL4',
    thumbnail: 'https://img.youtube.com/vi/WjY16WnNkL4/hqdefault.jpg',
    instructions: ['Stand with feet hip-width apart', 'Hinge at hips, keeping knees soft (not locked)', 'Let hands hang or rest lightly on shins/legs', 'Hold for 20-30 seconds', 'Keep your spine as straight as possible'],
    benefits: ['Improves hamstring flexibility', 'Decreases lower back tension', 'Reduces risk of sciatica', 'Helps with posture by balancing hip muscles'],
    frequency: '3-5 times per week'
  },
];

export default function ExercisesScreen({ onBack }: ExercisesScreenProps) {
  const [selectedExercise, setSelectedExercise] = useState<any>(null);
  const [completedExercises, setCompletedExercises] = useState<string[]>([]);
  const [lastResetDate, setLastResetDate] = useState<string>('');

  useEffect(() => {
    loadProgress();
  }, []);

  const loadProgress = async () => {
    try {
      const savedProgress = await AsyncStorage.getItem(STORAGE_KEY);
      if (savedProgress) {
        const { completed, date } = JSON.parse(savedProgress);
        const today = new Date().toDateString();

        if (date !== today) {
          // It's a new day, reset progress
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ completed: [], date: today }));
          setCompletedExercises([]);
          setLastResetDate(today);
        } else {
          setCompletedExercises(completed);
          setLastResetDate(date);
        }
      } else {
        const today = new Date().toDateString();
        setLastResetDate(today);
      }
    } catch (error) {
      console.error('Error loading exercise progress:', error);
    }
  };

  const saveProgress = async (newCompleted: string[]) => {
    try {
      const today = new Date().toDateString();
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ completed: newCompleted, date: today }));
    } catch (error) {
      console.error('Error saving exercise progress:', error);
    }
  };

  const handleMarkAsDone = (exerciseId: string) => {
    if (!completedExercises.includes(exerciseId)) {
      // Mark as done
      const newCompleted = [...completedExercises, exerciseId];
      setCompletedExercises(newCompleted);
      saveProgress(newCompleted);
      
      if (newCompleted.length === DAILY_GOAL) {
        Alert.alert('Goal Reached!', 'Congratulations! You have completed your daily posture goal.');
      }
    } else {
      // Undo mark as done
      const newCompleted = completedExercises.filter(id => id !== exerciseId);
      setCompletedExercises(newCompleted);
      saveProgress(newCompleted);
    }
    // Don't close modal automatically so user can see the undo state change if they want
    // setSelectedExercise(null); 
  };

  const renderDifficultyBadge = (difficulty: string) => {
    let color: string = theme.colors.success;
    if (difficulty === 'Medium' || difficulty === 'Intermediate') color = theme.colors.warning;
    if (difficulty === 'Hard' || difficulty === 'Advanced') color = theme.colors.danger;

    return (
      <View style={[styles.badge, { backgroundColor: `${color}15` }]}>
        <View style={[styles.badgeDot, { backgroundColor: color }]} />
        <Text style={[styles.badgeText, { color }]}>{difficulty}</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backButton} activeOpacity={0.7}>
            <ChevronLeft size={24} color={theme.colors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>PostureAware Chair</Text>
          <View style={{ width: 40 }} /> 
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {/* Daily Goal Card */}
          <LinearGradient
            colors={[theme.colors.primary, theme.colors.primaryDark]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.goalCard}
          >
            <View style={styles.goalHeader}>
              <View style={styles.goalTitleContainer}>
                <Text style={styles.goalTitle}>
                  {completedExercises.length >= DAILY_GOAL ? 'Daily Goal Completed!' : 'Daily Exercise Goal'}
                </Text>
                <Text style={styles.goalSubtitle}>
                  {completedExercises.length >= DAILY_GOAL 
                    ? 'Amazing work! You\'ve reached your goal for today.' 
                    : `Complete ${DAILY_GOAL} exercises to improve your posture`}
                </Text>
              </View>
              {completedExercises.length >= DAILY_GOAL ? (
                <View style={styles.goalSuccessIcon}>
                  <CheckCircle size={32} color="#FFF" />
                </View>
              ) : (
                <CheckCircle2 size={32} color="rgba(255,255,255,0.4)" />
              )}
            </View>

            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View 
                  style={[
                    styles.progressFill, 
                    { width: `${Math.min((completedExercises.length / DAILY_GOAL) * 100, 100)}%` }
                  ]} 
                />
              </View>
              <Text style={styles.progressText}>
                {completedExercises.length} of {DAILY_GOAL} completed today
              </Text>
            </View>
          </LinearGradient>

          {/* Main Section Title */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Daily 10-Minute Posture Routine</Text>
          </View>

          {/* Exercises List */}
          <View style={styles.exerciseList}>
            {exercises.map((item) => {
              const isCompleted = completedExercises.includes(item.id);
              return (
                <TouchableOpacity 
                  key={item.id} 
                  style={[styles.videoCard, isCompleted && styles.videoCardCompleted]} 
                  activeOpacity={0.9}
                  onPress={() => setSelectedExercise(item)}
                >
                  {/* Thumbnail */}
          <View style={styles.thumbnailContainer}>
            <Image
              source={{ uri: item.thumbnail }}
              style={styles.thumbnailImage}
            />
            <LinearGradient
              colors={['rgba(0,0,0,0.1)', 'rgba(0,0,0,0.3)']}
              style={styles.thumbnailOverlay}
            >
              {isCompleted ? (
                <View style={styles.completedOverlay}>
                  <CheckCircle size={48} color="#FFF" />
                  <Text style={styles.completedOverlayText}>DONE</Text>
                </View>
              ) : (
                <TouchableOpacity 
                  style={styles.playButton}
                  onPress={() => Linking.openURL(item.videoUrl)}
                >
                  <Play size={24} color="#FFF" fill="#FFF" />
                </TouchableOpacity>
              )}
            </LinearGradient>
            <View style={styles.typeBadge}>
              <Text style={styles.typeBadgeText}>{item.type}</Text>
            </View>
          </View>

                  {/* Content */}
                  <View style={styles.cardContent}>
                    <View style={styles.cardHeader}>
                      <View style={styles.titleRow}>
                        <Text style={styles.videoTitle} numberOfLines={1}>{item.title}</Text>
                        {isCompleted && (
                          <View style={styles.doneBadge}>
                            <CheckCircle size={14} color={theme.colors.success} />
                            <Text style={styles.doneBadgeText}>Done</Text>
                          </View>
                        )}
                      </View>
                      <View style={styles.verifiedRow}>
                        <View style={styles.certifiedBadge}>
                          <Award size={12} color="#FFF" />
                          <Text style={styles.certifiedText}>Certified</Text>
                        </View>
                        <Text style={styles.therapistText}>{item.therapist}</Text>
                      </View>
                    </View>

                    <View style={styles.metaRow}>
                      {renderDifficultyBadge(item.difficulty)}
                      <View style={styles.focusTag}>
                        <Text style={styles.focusTagText}>{item.focus}</Text>
                      </View>
                      <View style={styles.tag}>
                        <Text style={styles.tagText}>{item.bodyPart}</Text>
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Tip Card */}
          <View style={styles.tipCard}>
            <View style={styles.tipIconContainer}>
              <Info size={20} color={theme.colors.primary} />
            </View>
            <View style={styles.tipContent}>
              <Text style={styles.tipTitle}>Exercise Tips</Text>
              <Text style={styles.tipText}>
                Consistency is key! Try to complete posture exercises daily for best results.
              </Text>
            </View>
          </View>
        </ScrollView>

        {/* Exercise Detail Modal */}
        <Modal
          visible={!!selectedExercise}
          animationType="slide"
          presentationStyle="fullScreen"
          statusBarTranslucent={false}
          onRequestClose={() => setSelectedExercise(null)}
        >
          {selectedExercise && (
            <ExerciseDetailScreen 
              exercise={selectedExercise} 
              onBack={() => setSelectedExercise(null)} 
              isCompleted={completedExercises.includes(selectedExercise.id)}
              onMarkAsDone={() => handleMarkAsDone(selectedExercise.id)}
            />
          )}
        </Modal>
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
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    backgroundColor: theme.colors.card,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
      },
      android: {
        elevation: 2,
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
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.text.primary,
    letterSpacing: -0.5,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  goalCard: {
    borderRadius: 24,
    padding: 24,
    marginBottom: 32,
    ...theme.shadows.md,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  goalTitleContainer: {
    flex: 1,
    marginRight: 16,
  },
  goalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFF',
    marginBottom: 4,
  },
  goalSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.85)',
    lineHeight: 20,
  },
  goalSuccessIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressContainer: {
    width: '100%',
  },
  progressBar: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: 4,
    marginBottom: 12,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FFF',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFF',
  },
  sectionHeader: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: theme.colors.text.primary,
    letterSpacing: -0.5,
  },
  exerciseList: {
    gap: 20,
    marginBottom: 32,
  },
  videoCard: {
    backgroundColor: theme.colors.card,
    borderRadius: 20,
    overflow: 'hidden',
    ...theme.shadows.md,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  videoCardCompleted: {
    borderColor: theme.colors.success + '40',
    backgroundColor: '#F0FDF4',
  },
  thumbnailContainer: {
    height: 180,
    position: 'relative',
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  thumbnailOverlay: {
    width: '100%',
    height: '100%',
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(37, 99, 235, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 8,
  },
  completedOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(16, 185, 129, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  completedOverlayText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 2,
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
  typeBadge: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: 'rgba(37, 99, 235, 0.9)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  typeBadgeText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '700',
  },
  cardContent: {
    padding: 16,
  },
  cardHeader: {
    marginBottom: 12,
  },
  videoTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginBottom: 6,
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  doneBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.success + '15',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  doneBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: theme.colors.success,
  },
  verifiedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  therapistText: {
    fontSize: 13,
    color: theme.colors.text.secondary,
    fontWeight: '500',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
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
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.secondary,
  },
  focusTag: {
    backgroundColor: theme.colors.primary + '15',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  focusTagText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.primary,
  },
  tipCard: {
    backgroundColor: '#F0F9FF',
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    gap: 16,
    borderWidth: 1,
    borderColor: '#E0F2FE',
  },
  tipIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.sm,
  },
  tipContent: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  tipText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    lineHeight: 20,
  },
});
