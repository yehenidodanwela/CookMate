import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
  ScrollView,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import BottomNav from '../../components/common/BottomNav';
import { colors } from '../../styles/colors';
import { spacing } from '../../styles/spacing';
import { buttonStyles } from '../../styles/buttonStyles';

interface CookingStepsScreenProps {
  route: any;
  onNavigate: (screen: string) => void;
}

const { width } = Dimensions.get('window');

const CookingStepsScreen: React.FC<CookingStepsScreenProps> = ({ route, onNavigate }) => {
  const { recipe } = route.params;
  const [currentStep, setCurrentStep] = useState(0);
  const [activeTab, setActiveTab] = useState('Cooking');
  
  // Animation for character
  const characterPosition = new Animated.Value(-375);
  const stepTextOpacity = new Animated.Value(0);

  useEffect(() => {
    // Animate character from left to right
    Animated.timing(characterPosition, {
      toValue: 0,
      duration: 1200,
      useNativeDriver: true,
    }).start();
  }, [currentStep]);

  useEffect(() => {
    // Animate step text appearing slowly
    stepTextOpacity.setValue(0);
    Animated.timing(stepTextOpacity, {
      toValue: 1,
      duration: 600,
      delay: 400,
      useNativeDriver: true,
    }).start();
  }, [currentStep]);

  const steps = recipe.steps || [];
  const totalSteps = steps.length;
  const completedSteps = currentStep;

  // Determine which character to use (1 for odd steps, 2 for even steps)
  const currentStepNumber = currentStep + 1;
  const characterNumber = currentStepNumber % 2 === 1 ? 1 : 2;
  const characterImage =
    characterNumber === 1
      ? require('../../assets/images/illustrations/character/normal Cooking Steps Character 1.png')
      : require('../../assets/images/illustrations/character/normal Cooking Steps Character 2.png');

  const handleNextStep = () => {
    if (currentStep < totalSteps - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePreviousStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    } else {
      // Navigate back to recipes screen
      onNavigate('Recipes');
    }
  };

  const handleTabPress = (tab: string) => {
    setActiveTab(tab);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Current Step Number */}
        <Text style={styles.stepNumber}>
          Step {currentStep + 1} of {totalSteps}
        </Text>

        {/* Background Image with Character */}
        <View style={styles.contentWrapper}>
          <Image
            source={require('../../assets/images/illustrations/backgrounds/Background.jpg')}
            style={styles.backgroundImage}
          />

          {/* Character Animation */}
          <Animated.Image
            source={characterImage}
            style={[
              styles.character,
              {
                transform: [{ translateX: characterPosition }],
              },
            ]}
          />

          {/* Step Text Speaking Bubble */}
          <Animated.View
            style={[
              styles.stepTextContainer,
              {
                opacity: stepTextOpacity,
              },
            ]}
          >
            <View style={styles.speechBubble}>
              <Text style={styles.stepDescription} numberOfLines={5}>
                {steps[currentStep]}
              </Text>
              <View style={styles.bubbleTail} />
            </View>
          </Animated.View>
        </View>

        {/* Back and Next Buttons */}
        <View style={styles.buttonsContainer}>
          <TouchableOpacity
            style={[buttonStyles.button, styles.buttonStyle]}
            onPress={handlePreviousStep}
          >
            <MaterialCommunityIcons
              name="chevron-left"
              size={24}
              color={colors.buttontext}
            />
            <Text style={buttonStyles.text}>Back</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              buttonStyles.button,
              styles.buttonStyle,
              currentStep === totalSteps - 1 && styles.nextButtonDisabled,
            ]}
            onPress={handleNextStep}
            disabled={currentStep === totalSteps - 1}
          >
            <Text style={[buttonStyles.text, currentStep === totalSteps - 1 && styles.nextButtonDisabledText]}>
              Next
            </Text>
            <MaterialCommunityIcons
              name="chevron-right"
              size={24}
              color={currentStep === totalSteps - 1 ? colors.placeholdersAndMutedText : colors.buttontext}
            />
          </TouchableOpacity>
        </View>
      </ScrollView>

      <BottomNav
        activeTab={activeTab}
        onTabPress={handleTabPress}
        onNavigate={onNavigate}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.md,
  },
  stepNumber: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.headings,
    textAlign: 'center',
    marginTop: spacing.md,
    marginBottom: spacing.md,
  },
  contentWrapper: {
    position: 'relative',
    marginBottom: spacing.lg,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: colors.cardBackground,
    elevation: 4,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    width: 375,
    height: 507,
    alignSelf: 'center',
  },
  backgroundImage: {
    width: 375,
    height: 507,
    backgroundColor: colors.tagsAndSearchBar,
  },
  character: {
    position: 'absolute',
    left: 0,
    bottom: 0,
    width: 375,
    height: 507,
    resizeMode: 'contain',
  },
  stepTextContainer: {
    position: 'absolute',
    right: spacing.lg,
    top: spacing.xl,
    maxWidth: '55%',
  },
  speechBubble: {
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    padding: spacing.md,
    borderRadius: 16,
    elevation: 4,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  bubbleTail: {
    position: 'absolute',
    bottom: -12,
    right: 24,
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: 'rgba(255, 255, 255, 0.98)',
    borderLeftWidth: 12,
    borderRightWidth: 0,
    borderTopWidth: 12,
  },
  stepDescription: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.headings,
    lineHeight: 22,
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  buttonStyle: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  nextButtonDisabled: {
    opacity: 0.5,
  },
  nextButtonDisabledText: {
    color: colors.placeholdersAndMutedText,
  },
});

export default CookingStepsScreen;
