import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView, Dimensions } from 'react-native';
import { AlertTriangle, ChevronRight, X, PlayCircle, Clock } from 'lucide-react-native';

const { width } = Dimensions.get('window');

interface BadPostureScreenProps {
  onBack: () => void;
}

import { theme } from '../theme';

export default function BadPostureScreen({ onBack }: BadPostureScreenProps) {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>PostureAwareProposal 1.0</Text>
      </View>

      {/* Main Content */}
      <View style={styles.mainContent}>
        {/* Alert Icon */}
        <View style={styles.alertIconOuter}>
          <View style={styles.alertIconInner}>
            <AlertTriangle size={48} color={theme.colors.danger} strokeWidth={2.5} />
          </View>
        </View>

        {/* Alert Card */}
        <View style={styles.alertCard}>
          {/* Title */}
          <Text style={styles.cardTitle}>
            Bad Posture Detected!
          </Text>
          
          {/* Description */}
          <Text style={styles.cardDescription}>
            Please adjust your posture to avoid strain and discomfort.
          </Text>

          {/* Issues Detected */}
          <View style={styles.issuesContainer}>
            <Text style={styles.issuesTitle}>Issues Detected:</Text>
            
            <View style={styles.issueItem}>
              <AlertTriangle size={16} color={theme.colors.danger} style={styles.issueIcon} />
              <Text style={styles.issueText}>Head is tilted forward</Text>
            </View>

            <View style={styles.issueItem}>
              <AlertTriangle size={16} color={theme.colors.danger} style={styles.issueIcon} />
              <Text style={styles.issueText}>Shoulders are hunched</Text>
            </View>

            <View style={styles.issueItem}>
              <AlertTriangle size={16} color={theme.colors.danger} style={styles.issueIcon} />
              <Text style={styles.issueText}>Spine is not aligned</Text>
            </View>
          </View>

          {/* Buttons */}
          <View style={styles.buttonsContainer}>
            <TouchableOpacity style={styles.viewExercisesButton}>
              <Text style={styles.viewExercisesButtonText}>View Exercises</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              onPress={onBack}
              style={styles.checkPostureButton}
            >
              <Text style={styles.checkPostureButtonText}>Check Posture</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Duration */}
        <View style={styles.durationContainer}>
          <Text style={styles.durationText}>
            Bad posture duration: <Text style={styles.durationHighlight}>12 minutes</Text>
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  contentContainer: {
    flexGrow: 1,
  },
  header: {
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.xl,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.divider,
  },
  headerTitle: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.text.primary,
  },
  mainContent: {
    flex: 1,
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: 32,
    paddingBottom: 80,
    alignItems: 'center',
  },
  alertIconOuter: {
    width: 128,
    height: 128,
    backgroundColor: theme.colors.dangerLight, // was red-50, now red-100 (close enough)
    borderRadius: 64,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  alertIconInner: {
    width: 80,
    height: 80,
    backgroundColor: '#FEE2E2', // bg-red-100 - keeping hardcoded if theme.colors.dangerLight is same, but better use theme
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertCard: {
    width: '100%',
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.xl,
    padding: 24,
    marginBottom: 24,
    // Shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.danger,
    textAlign: 'center',
    marginBottom: 12,
  },
  cardDescription: {
    fontSize: theme.typography.fontSizes.sm, // was 14
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  issuesContainer: {
    backgroundColor: theme.colors.dangerLight,
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    gap: 10,
  },
  issuesTitle: {
    fontSize: theme.typography.fontSizes.sm, // was 14
    fontWeight: theme.typography.fontWeights.semibold,
    color: theme.colors.text.primary,
    marginBottom: 12,
  },
  issueItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  issueIcon: {
    marginTop: 2,
  },
  issueText: {
    fontSize: theme.typography.fontSizes.sm, // was 14
    color: theme.colors.danger,
  },
  buttonsContainer: {
    gap: 12,
  },
  viewExercisesButton: {
    width: '100%',
    backgroundColor: theme.colors.danger,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  viewExercisesButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: theme.typography.fontWeights.medium,
  },
  checkPostureButton: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: theme.colors.danger,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  checkPostureButtonText: {
    color: theme.colors.danger,
    fontSize: 15,
    fontWeight: theme.typography.fontWeights.medium,
  },
  durationContainer: {
    alignItems: 'center',
  },
  durationText: {
    fontSize: theme.typography.fontSizes.sm, // was 14
    color: theme.colors.text.secondary,
  },
  durationHighlight: {
    color: theme.colors.danger,
    fontWeight: theme.typography.fontWeights.semibold,
  },
});
