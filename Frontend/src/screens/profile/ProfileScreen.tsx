import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import BottomNav from '../../components/common/BottomNav';
import { colors } from '../../styles/colors';

interface ProfileScreenProps {
  onNavigate?: (screen: string) => void;
}

type ProfileOption = {
  label: string;
  action: () => void;
};

const ProfileScreen: React.FC<ProfileScreenProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState('Profile');

  const options: ProfileOption[] = useMemo(
    () => [
      { label: 'Personal Details', action: () => {} },
      { label: 'Allergies', action: () => onNavigate?.('ProfileAllergies') },
      { label: 'Connect CookMate Smart Sensor', action: () => {} },
      { label: 'Help & Support', action: () => {} },
      { label: 'About', action: () => {} },
      { label: 'Terms & Conditions', action: () => {} },
      { label: 'Sign Out', action: () => onNavigate?.('Welcome') },
      { label: 'Delete My Account', action: () => {} },
    ],
    [onNavigate]
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => onNavigate?.('Home')}
          accessibilityRole="button"
          accessibilityLabel="Go back to home"
        >
          <MaterialCommunityIcons name="chevron-left" size={30} color={colors.headings} />
        </TouchableOpacity>

        <Text style={styles.title}>My Profile</Text>
      </View>

      <ScrollView style={styles.optionsContainer} showsVerticalScrollIndicator={false}>
        {options.map((option) => (
          <TouchableOpacity
            key={option.label}
            style={styles.optionRow}
            onPress={option.action}
            accessibilityRole="button"
            accessibilityLabel={option.label}
          >
            <Text style={styles.optionText}>{option.label}</Text>
            <MaterialCommunityIcons name="chevron-right" size={28} color={colors.headings} />
          </TouchableOpacity>
        ))}
      </ScrollView>

      <BottomNav
        activeTab={activeTab}
        onTabPress={setActiveTab}
        onNavigate={onNavigate}
      />
    </View>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.appBackground,
  },
  header: {
    paddingTop: 52,
    paddingHorizontal: 22,
    marginBottom: 26,
    position: 'relative',
  },
  backButton: {
    position: 'absolute',
    left: 18,
    top: 46,
    zIndex: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.headings,
    textAlign: 'center',
  },
  optionsContainer: {
    flex: 1,
    paddingHorizontal: 18,
  },
  optionRow: {
    backgroundColor: colors.cardBackground,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: colors.secondaryBoarders,
    minHeight: 64,
    paddingHorizontal: 20,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  optionText: {
    fontSize: 18,
    fontWeight: '500',
    color: colors.bodyText,
    maxWidth: '86%',
  },
});