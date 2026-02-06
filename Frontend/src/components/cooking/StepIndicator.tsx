import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import { colors } from '../../styles/colors';
import { spacing } from '../../styles/spacing';

interface StepIndicatorProps {
  totalSteps: number;
  completedSteps: number;
  currentStep: number;
}

const { width } = Dimensions.get('window');

const StepIndicator: React.FC<StepIndicatorProps> = ({
  totalSteps,
  completedSteps,
  currentStep,
}) => {
  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {Array.from({ length: totalSteps }).map((_, index) => {
          const isCompleted = index < completedSteps;
          const isCurrent = index === currentStep;

          return (
            <View key={index} style={styles.stepGroup}>
              <View
                style={[
                  styles.circle,
                  isCompleted && styles.completedCircle,
                  isCurrent && styles.currentCircle,
                ]}
              >
                {isCompleted ? (
                  <Text style={styles.completedIcon}>✓</Text>
                ) : (
                  <Text style={styles.stepNumber}>{index + 1}</Text>
                )}
              </View>
              {index < totalSteps - 1 && (
                <View
                  style={[
                    styles.connector,
                    isCompleted && styles.completedConnector,
                  ]}
                />
              )}
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.background,
  },
  scrollContent: {
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
  },
  stepGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  circle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.tagsAndSearchBar,
    borderWidth: 2,
    borderColor: colors.buttonBackground,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: spacing.xs,
  },
  completedCircle: {
    backgroundColor: colors.headings,
    borderColor: colors.headings,
  },
  currentCircle: {
    borderColor: colors.buttonBackground,
    borderWidth: 3,
    backgroundColor: colors.tagsAndSearchBar,
  },
  stepNumber: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.headings,
  },
  completedIcon: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.white,
  },
  connector: {
    width: 24,
    height: 2,
    backgroundColor: colors.tagsAndSearchBar,
    marginHorizontal: spacing.xs,
  },
  completedConnector: {
    backgroundColor: colors.headings,
  },
});

export default StepIndicator;
