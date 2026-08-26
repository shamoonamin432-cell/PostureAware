import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';
import { ArrowRight } from 'lucide-react-native';

interface WelcomeScreenProps {
  onContinue: () => void;
}

function NextButton({ onClick }: { onClick: () => void }) {
  return (
    <TouchableOpacity
      onPress={onClick}
      style={styles.button}
      activeOpacity={0.8}
    >
      <View style={styles.buttonContent}>
        <ArrowRight color="#FFFFFF" size={24} />
      </View>
    </TouchableOpacity>
  );
}

import { theme } from '../theme';

export default function WelcomeScreen({ onContinue }: WelcomeScreenProps) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.textBlock}>
          <Text style={styles.title}>
            Welcome to Posture Aware
          </Text>
          <Text style={styles.subtitle}>
            Your Smart Companion for Healthy Posture
          </Text>
        </View>

        <View style={styles.buttonRow}>
          <View style={styles.buttonSpacer} />
          <NextButton onClick={onContinue} />
        </View>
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
    backgroundColor: theme.colors.background,
    paddingHorizontal: 36,
    paddingVertical: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontFamily: 'Mulish',
    fontWeight: '800',
    fontSize: theme.typography.fontSizes.xxl,
    color: theme.colors.text.primary,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: 'Mulish',
    fontWeight: '300',
    fontSize: theme.typography.fontSizes.lg,
    color: theme.colors.text.secondary,
    textAlign: 'center',
  },
  textBlock: {
    gap: 4,
    marginTop: 0,
    alignItems: 'center',
  },
  button: {
    width: 50,
    height: 50,
  },
  buttonRow: {
    position: 'absolute',
    bottom: 40,
    right: 36,
  },
  buttonSpacer: {
    flex: 1,
  },
  buttonContent: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'black',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  }
});
