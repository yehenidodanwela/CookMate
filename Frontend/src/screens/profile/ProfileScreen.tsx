import React, { useMemo, useState } from 'react';
import { Audio } from 'expo-av';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import BottomNav from '../../components/common/BottomNav';
import AlertModal from '../../components/common/AlertModal';
import { colors } from '../../styles/colors';
import { signOut } from 'firebase/auth';
import { auth } from '../../services/firebase';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../../services/api';

interface ProfileScreenProps {
  onNavigate?: (screen: string) => void;
}

type ProfileOption = {
  label: string;
  action: () => void;
};

const ProfileScreen: React.FC<ProfileScreenProps> = ({ onNavigate }) => {
    // Play tap sound
    const playTapSound = async () => {
      try {
        const { sound } = await Audio.Sound.createAsync(
          require('../../assets/audio/tap.mp3')
        );
        await sound.playAsync();
        setTimeout(() => sound.unloadAsync(), 1000);
      } catch (e) {}
    };
  const [activeTab, setActiveTab] = useState('Profile');
  const [showSignOutModal, setShowSignOutModal] = useState(false);
  const [showDeleteWarningModal, setShowDeleteWarningModal] = useState(false);
  const [loading, setLoading] = useState(false);

  // ─── Sign Out ───────────────────────────────────────────────────────────────
  const handleSignOut = async () => {
    try {
      await signOut(auth);
      await AsyncStorage.removeItem('idToken');
      await AsyncStorage.removeItem('uid');
      setShowSignOutModal(false);
      onNavigate?.('CreateAnAccount');
    } catch (error) {
      setShowSignOutModal(false);
      onNavigate?.('CreateAnAccount');
    }
  };

  // ─── Delete Account ─────────────────────────────────────────────────────────
  const handleDeleteAccount = async () => {
    setLoading(true);
    try {
      const idToken = await AsyncStorage.getItem('idToken');
      await api.delete('/api/auth/account', {
        headers: { Authorization: `Bearer ${idToken}` },
      });
      await signOut(auth);
      await AsyncStorage.removeItem('idToken');
      await AsyncStorage.removeItem('uid');
      setShowDeleteWarningModal(false);
      onNavigate?.('CreateAnAccount');
    } catch (error) {
      setShowDeleteWarningModal(false);
      onNavigate?.('DeleteAccount');
    } finally {
      setLoading(false);
    }
  };

  const options: ProfileOption[] = useMemo(
    () => [
      { label: 'Personal Details', action: () => onNavigate?.('PersonalDetails') },
      { label: 'Allergies', action: () => onNavigate?.('ProfileAllergies') },
      { label: 'Connect CookMate Smart Sensor', action: () => {} },
      { label: 'Help & Support', action: () => onNavigate?.('HelpSupport') },
      { label: 'About', action: () => onNavigate?.('About') },
      { label: 'Terms & Conditions', action: () => onNavigate?.('TermsConditions') },
      { label: 'Sign Out', action: () => setShowSignOutModal(true) },
      { label: 'Delete My Account', action: () => setShowDeleteWarningModal(true) },
    ],
    [onNavigate]
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => {
            playTapSound();
            setTimeout(() => onNavigate?.('Home'), 120);
          }}
          accessibilityRole="button"
          accessibilityLabel="Go back to home"
        >
          <MaterialCommunityIcons name="chevron-left" size={30} color={colors.headings} />
        </TouchableOpacity>
        <Text style={styles.title}>My Profile</Text>
      </View>

      <ScrollView style={styles.optionsContainer} showsVerticalScrollIndicator={false}>
        {options.map((option) => (
          <View key={option.label} style={styles.optionRow}>
            <TouchableOpacity
              style={{ flex: 1 }}
              onPress={() => {
                playTapSound();
                setTimeout(option.action, 120);
              }}
              accessibilityRole="button"
              accessibilityLabel={option.label + ' text'}
            >
              <Text style={styles.optionText}>{option.label}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                playTapSound();
                setTimeout(option.action, 120);
              }}
              accessibilityRole="button"
              accessibilityLabel={option.label + ' arrow'}
            >
              <MaterialCommunityIcons name="chevron-right" size={28} color={colors.headings} />
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>

      <BottomNav
        activeTab={activeTab}
        onTabPress={setActiveTab}
        onNavigate={onNavigate}
      />

      {/* Sign Out Modal */}
      <AlertModal
        visible={showSignOutModal}
        title="Are you sure you want to sign out?"
        message=""
        icon={(
          <Image
            source={require('../../assets/images/icons/signout.png')}
            style={styles.signOutIcon}
            resizeMode="contain"
          />
        )}
        onClose={() => setShowSignOutModal(false)}
        onConfirm={handleSignOut}
        confirmButtonText="Sign Out"
      />

      {/* Delete Account Modal */}
      <AlertModal
        visible={showDeleteWarningModal}
        title="Are you sure you want to Delete your account?"
        message="Deleting your account will permanently remove all your data, including your favorite recipes and preferences. This action cannot be undone."
        icon={(
          <Image
            source={require('../../assets/images/icons/warning.png')}
            style={styles.deleteWarningIcon}
            resizeMode="contain"
          />
        )}
        onClose={() => setShowDeleteWarningModal(false)}
        onConfirm={handleDeleteAccount}
        confirmButtonText={loading ? 'Deleting...' : 'Delete'}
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
    marginTop: 10,
  },
  title: {
    fontSize: 24,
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
    fontSize: 16,
    fontWeight: '500',
    color: colors.bodyText,
    maxWidth: '86%',
  },
  signOutIcon: {
    width: 56,
    height: 56,
  },
  deleteWarningIcon: {
    width: 56,
    height: 56,
  },
});