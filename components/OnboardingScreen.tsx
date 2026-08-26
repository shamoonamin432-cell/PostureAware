import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Image, 
  Platform, 
  StatusBar,
  Dimensions
} from 'react-native';
import { ArrowRight } from 'lucide-react-native';

import { theme } from '../theme';

const { width, height } = Dimensions.get('window');

interface OnboardingScreenProps {
  onContinue?: () => void;
}

export default function OnboardingScreen({ onContinue }: OnboardingScreenProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  
  const handleNext = () => {
    if (currentSlide === 3) {
      if (onContinue) {
        onContinue();
      }
    } else {
      setCurrentSlide(prev => Math.min(prev + 1, 3));
    }
  };

  // ... (renderSlide1 logic)
  const renderSlide1 = () => (
    <View style={styles.fullScreenContainer}>
      <Image 
        source={require('../assets/2e65359ae2e5a1403e5c9df22309fd56a30f2cc2.png')} 
        style={styles.backgroundImage}
        resizeMode="cover"
      />
      <TouchableOpacity onPress={handleNext} style={styles.floatingButton}>
        <View style={styles.buttonCircle}>
          <ArrowRight size={24} color={theme.colors.text.white} />
        </View>
      </TouchableOpacity>
    </View>
  );

  // ... (renderContentSlide logic)
  const renderContentSlide = (
    imageSource: any, 
    title1: string, 
    title2: string, 
    subtitle1: string, 
    subtitle2: string | null,
    slideIndex: number
  ) => (
    <View style={styles.slideContainer}>
      <View style={styles.imageContainer}>
        <Image 
          source={imageSource} 
          style={styles.contentImage}
          resizeMode="contain"
        />
      </View>
      
      <View style={styles.textContainer}>
        <View>
          <Text style={styles.titleText}>{title1}</Text>
          <Text style={styles.titleText}>{title2}</Text>
        </View>
        
        <View style={styles.subtitleContainer}>
          <Text style={styles.subtitleText}>{subtitle1}</Text>
          {subtitle2 && <Text style={styles.subtitleText}>{subtitle2}</Text>}
        </View>

        <View style={styles.footer}>
          <View style={styles.indicators}>
            {[1, 2, 3].map((index) => (
              <View 
                key={index} 
                style={[
                  styles.indicator, 
                  index === slideIndex ? styles.activeIndicator : styles.inactiveIndicator
                ]} 
              />
            ))}
          </View>
          
          <TouchableOpacity onPress={handleNext} style={styles.nextButton}>
            <View style={styles.buttonCircle}>
              <ArrowRight size={24} color={theme.colors.text.white} />
            </View>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      {/* ... (rest of render logic remains) */}
      {currentSlide === 0 && renderSlide1()}
      {currentSlide === 1 && renderContentSlide(
        require('../assets/05da29b4373122ce023219e1e17b8a540a654589.png'),
        "Monitor Your",
        "Posture in Real Time",
        "Live sitting posture detection using",
        "smart sensors",
        1
      )}
      {currentSlide === 2 && renderContentSlide(
        require('../assets/70fef113eea0dc64f75ca7ccc7f23a47d5ee2021.png'),
        "Get Instant",
        "Posture Alerts",
        "Receive timely alerts to correct poor",
        "sitting habits",
        2
      )}
      {currentSlide === 3 && renderContentSlide(
        require('../assets/b01e1276db1df71067213a0142dfb8d1cbd8a7a3.png'),
        "Track Progress",
        "& Get Expert Support",
        "View posture history, health",
        "reports, and consult professionals",
        3
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  fullScreenContainer: {
    flex: 1,
    width: width,
    height: height,
    position: 'relative',
  },
  backgroundImage: {
    width: '100%',
    height: '100%',
  },
  floatingButton: {
    position: 'absolute',
    bottom: 80,
    right: 40,
  },
  slideContainer: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  imageContainer: {
    flex: 0.6,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: theme.spacing.lg,
  },
  contentImage: {
    width: width * 0.8,
    height: '100%',
  },
  textContainer: {
    flex: 0.4,
    paddingHorizontal: 24,
    paddingTop: theme.spacing.lg,
    justifyContent: 'flex-start',
  },
  titleText: {
    fontSize: 32,
    fontWeight: '800',
    color: theme.colors.text.primary,
    lineHeight: 40,
    fontFamily: Platform.OS === 'ios' ? 'Mulish-ExtraBold' : 'System',
  },
  subtitleContainer: {
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.xl + 6, // 30
  },
  subtitleText: {
    fontSize: theme.typography.fontSizes.lg,
    color: theme.colors.text.secondary,
    lineHeight: 24,
    fontFamily: Platform.OS === 'ios' ? 'Mulish-Light' : 'System',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 'auto',
    marginBottom: 40,
  },
  indicators: {
    flexDirection: 'row',
    gap: 6,
  },
  indicator: {
    height: 6,
    borderRadius: 3,
  },
  activeIndicator: {
    width: 16,
    backgroundColor: theme.colors.primary,
  },
  inactiveIndicator: {
    width: 13,
    backgroundColor: theme.colors.primaryLight,
  },
  nextButton: {
    // Positioning handled by flex layout in footer
  },
  buttonCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#000000', // Keep black as it's distinct from text
    justifyContent: 'center',
    alignItems: 'center',
  },
});
