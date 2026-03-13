import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import MaterialIcon from '@expo/vector-icons/MaterialCommunityIcons';
import AppButton from '../../components/common/AppButton';
import BottomNav from '../../components/common/BottomNav';
import { colors } from '../../styles/colors';
import { uiSounds } from '../../services/audio/uiSounds';

interface ServingsScreenProps {
  onNavigate?: (screen: string) => void;
  servings?: string;
  onServingsChange?: (servings: string) => void;
}

const ServingsScreen: React.FC<ServingsScreenProps> = ({
  onNavigate,
  servings: initialServings = '1',
  onServingsChange,
}) => {
  const [activeTab, setActiveTab] = useState('Cooking');
  const [servings, setServings] = useState<string>(initialServings);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    onServingsChange?.(servings);
  }, [servings, onServingsChange]);

  const handleDecrease = () => {
    const currentValue = parseInt(servings) || 1;
    if (currentValue > 1) {
      setServings((currentValue - 1).toString());
    }
  };

  const handleIncrease = () => {
    const currentValue = parseInt(servings) || 1;
    setServings((currentValue + 1).toString());
  };

  const handleDecreasePress = async () => {
    await uiSounds.playButtonClick();
    handleDecrease();
  };

  const handleIncreasePress = async () => {
    await uiSounds.playButtonClick();
    handleIncrease();
  };

  const handleInputChange = (text: string) => {
    const numericValue = text.replace(/[^0-9]/g, '');
    if (numericValue === '') {
      setServings('');
    } else {
      const value = parseInt(numericValue);
      if (value <= 999) {
        setServings(numericValue);
      }
    }
  };

  const handleInputBlur = () => {
    if (!servings || parseInt(servings) < 1) {
      setServings('1');
    }
    setIsEditing(false);
  };

  return (
    <View style={styles.container}>
      {/* Heading */}
      <View style={styles.headingContainer}>
        <Text style={styles.heading}>
          How many people are you cooking for today?
        </Text>
        <Text style={styles.subheading}>
          Let us know the number of servings so we can adjust the recipe size for you.
        </Text>
      </View>

      {/* Servings Capsule Button */}
      <View style={styles.servingsCapsuleContainer}>
        <TouchableOpacity
          style={styles.decreaseButtonCapsule}
          onPress={handleDecreasePress}
          activeOpacity={0.7}
        >
          <MaterialIcon name="minus" size={20} color={colors.white} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.servingsMiddleContainer}
          onPress={() => setIsEditing(true)}
          activeOpacity={1}
        >
          {isEditing ? (
            <TextInput
              style={styles.servingsInput}
              value={servings}
              onChangeText={handleInputChange}
              onBlur={handleInputBlur}
              keyboardType="number-pad"
              autoFocus
              maxLength={3}
            />
          ) : (
            <Text style={styles.servingsText}>{servings}</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.increaseButtonCapsule}
          onPress={handleIncreasePress}
          activeOpacity={0.7}
        >
          <MaterialIcon name="plus" size={20} color={colors.white} />
        </TouchableOpacity>
      </View>

      {/* Spacing filler */}
      <View style={styles.spacer} />

      {/* Back and Generate Recipes Buttons */}
      <View style={styles.buttonContainer}>
        <AppButton
          title="Back"
          onPress={() => onNavigate?.('CuisineTypes')}
          style={styles.buttonWidth}
        />
        <AppButton
          title="Generate"
          onPress={() => {
            console.log('Servings selected:', servings);
            onNavigate?.('Recipes');
          }}
          style={styles.generateButtonWidth}
        />
      </View>

      {/* Bottom Navigation */}
      <BottomNav
        activeTab={activeTab}
        onTabPress={setActiveTab}
        onNavigate={onNavigate}
        requireExitConfirmation
        exitConfirmationTitle="Are you sure you want to go?"
        exitConfirmationMessage="Once you leave this flow, you may need to start your cooking session again."
        exitConfirmationButtonText="Continue"
      />
    </View>
  );
};

export default ServingsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.appBackground,
  },
  headingContainer: {
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 40,
  },
  heading: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.headings,
    marginBottom: 8,
  },
  subheading: {
    fontSize: 14,
    fontWeight: '400',
    color: colors.bodyText,
    lineHeight: 20,
  },
  servingsCapsuleContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 50,
    borderWidth: 1,
    borderColor: colors.secondaryBoarders,
    overflow: 'hidden',
    alignSelf: 'center',
    height: 60,
    width: 280,
  },
  decreaseButtonCapsule: {
    width: 60,
    height: 60,
    borderTopLeftRadius: 50,
    borderBottomLeftRadius: 50,
    borderTopRightRadius: 0,
    borderBottomRightRadius: 0,
    backgroundColor: colors.buttonBackground,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: -1,
  },
  increaseButtonCapsule: {
    width: 60,
    height: 60,
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: 0,
    borderTopRightRadius: 50,
    borderBottomRightRadius: 50,
    backgroundColor: colors.buttonBackground,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: -1,
  },
  servingsMiddleContainer: {
    flex: 1,
    height: 60,
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 8,
    borderRadius: 0,
    minWidth: 160,
  },
  servingsInput: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.headings,
    textAlign: 'center',
    padding: 0,
  },
  servingsText: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.headings,
    textAlign: 'center',
  },
  spacer: {
    flex: 1,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.appBackground,
    justifyContent: 'center',
  },
  buttonWidth: {
    width: 150,
  },
  generateButtonWidth: {
    width: 180,
  },
});
