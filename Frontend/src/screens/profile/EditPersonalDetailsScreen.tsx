import { Audio } from 'expo-av';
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
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Image,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AppButton from '../../components/common/AppButton';
import BottomNav from '../../components/common/BottomNav';
import AlertModal from '../../components/common/AlertModal';
import { colors } from '../../styles/colors';

type PersonalDetails = {
  name: string;
  email: string;
};

type EditPersonalDetailsScreenProps = {
  onNavigate?: (screen: string, data?: any) => void;
  personalDetails: PersonalDetails;
  onSaveDetails: (details: PersonalDetails) => void;
};

const EditPersonalDetailsScreen: React.FC<EditPersonalDetailsScreenProps> = ({
  onNavigate,
  personalDetails,
  onSaveDetails,
}) => {
  const splitName = personalDetails.name.trim().split(/\s+/);
  const [firstName, setFirstName] = useState(splitName[0] ?? '');
  const [lastName, setLastName] = useState(splitName.slice(1).join(' '));
  const [email, setEmail] = useState(personalDetails.email);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [activeTab, setActiveTab] = useState('Profile');
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [currentPasswordError, setCurrentPasswordError] = useState('');
  const [confirmPasswordError, setConfirmPasswordError] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const validatePasswordFields = (): boolean => {
    let hasError = false;
    setCurrentPasswordError('');
    setConfirmPasswordError('');

    const changingPassword =
      currentPassword.trim().length > 0 ||
      newPassword.trim().length > 0 ||
      confirmPassword.trim().length > 0;

    if (!changingPassword) {
      return true;
    }

    // Mock current password check for UI flow.
    if (currentPassword.trim() !== 'password123') {
      setCurrentPasswordError('Password do not match!');
      hasError = true;
    }

    if (newPassword.trim().length < 6 || newPassword !== confirmPassword) {
      setConfirmPasswordError('Password do not match!');
      hasError = true;
    }

    return !hasError;
  };

  const handleSaveChanges = () => {
    if (!validatePasswordFields()) {
      return;
    }

    const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
    onSaveDetails({
      name: fullName || personalDetails.name,
      email: email.trim() || personalDetails.email,
    });
    setShowSuccessModal(true);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => {
            playTapSound();
            setTimeout(() => onNavigate?.('PersonalDetails'), 120);
          }}
          accessibilityRole="button"
          accessibilityLabel="Go back to personal details"
        >
          <MaterialCommunityIcons name="chevron-left" size={30} color={colors.headings} />
        </TouchableOpacity>

        <Text style={styles.title}>Edit Profile</Text>
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        <TextInput
          style={[styles.input, focusedField === 'firstName' && styles.inputFocused]}
          value={firstName}
          onChangeText={setFirstName}
          onFocus={() => setFocusedField('firstName')}
          onBlur={() => setFocusedField(null)}
          placeholder="First Name"
          placeholderTextColor={colors.placeholdersAndMutedText}
        />

        <TextInput
          style={[styles.input, focusedField === 'lastName' && styles.inputFocused]}
          value={lastName}
          onChangeText={setLastName}
          onFocus={() => setFocusedField('lastName')}
          onBlur={() => setFocusedField(null)}
          placeholder="Last Name"
          placeholderTextColor={colors.placeholdersAndMutedText}
        />

        <TextInput
          style={[styles.input, focusedField === 'email' && styles.inputFocused]}
          value={email}
          onChangeText={setEmail}
          onFocus={() => setFocusedField('email')}
          onBlur={() => setFocusedField(null)}
          placeholder="Email"
          placeholderTextColor={colors.placeholdersAndMutedText}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <TextInput
          style={[
            styles.input,
            focusedField === 'currentPassword' && styles.inputFocused,
            currentPasswordError ? styles.inputError : null,
          ]}
          value={currentPassword}
          onChangeText={setCurrentPassword}
          onFocus={() => setFocusedField('currentPassword')}
          onBlur={() => setFocusedField(null)}
          placeholder="Enter Current Password"
          placeholderTextColor={colors.placeholdersAndMutedText}
          secureTextEntry
        />
        {!!currentPasswordError && <Text style={styles.errorText}>{currentPasswordError}</Text>}

        <TextInput
          style={[styles.input, focusedField === 'newPassword' && styles.inputFocused]}
          value={newPassword}
          onChangeText={setNewPassword}
          onFocus={() => setFocusedField('newPassword')}
          onBlur={() => setFocusedField(null)}
          placeholder="Enter New Password"
          placeholderTextColor={colors.placeholdersAndMutedText}
          secureTextEntry
        />

        <TextInput
          style={[
            styles.input,
            focusedField === 'confirmPassword' && styles.inputFocused,
            confirmPasswordError ? styles.inputError : null,
          ]}
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          onFocus={() => setFocusedField('confirmPassword')}
          onBlur={() => setFocusedField(null)}
          placeholder="Confirm Password"
          placeholderTextColor={colors.placeholdersAndMutedText}
          secureTextEntry
        />
        {!!confirmPasswordError && <Text style={styles.errorText}>{confirmPasswordError}</Text>}

        <AppButton
          title="Save Changes"
          onPress={handleSaveChanges}
          style={styles.saveButton}
        />
      </ScrollView>

      <BottomNav
        activeTab={activeTab}
        onTabPress={setActiveTab}
        onNavigate={onNavigate}
      />

      <AlertModal
        visible={showSuccessModal}
        title="Profile Updated!"
        message="Your changes have been saved successfully."
        icon={(
          <Image
            source={require('../../assets/images/icons/success.png')}
            style={styles.successIcon}
            resizeMode="contain"
          />
        )}
        onClose={() => setShowSuccessModal(false)}
        onConfirm={() => {
          setShowSuccessModal(false);
          onNavigate?.('PersonalDetails');
        }}
        confirmButtonText="Continue"
      />
    </View>
  );
};

export default EditPersonalDetailsScreen;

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
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 6,
  },
  contentContainer: {
    paddingBottom: 24,
  },
  input: {
    backgroundColor: colors.cardBackground,
    borderWidth: 1,
    borderColor: colors.secondaryBoarders,
    borderRadius: 20,
    paddingHorizontal: 18,
    height: 56,
    fontSize: 16,
    color: colors.headings,
    marginBottom: 14,
  },
  inputFocused: {
    borderColor: '#FD7E0F',
    borderWidth: 1.5,
  },
  inputError: {
    borderColor: '#E3342F',
    borderWidth: 1.5,
  },
  errorText: {
    color: '#E3342F',
    fontSize: 12,
    marginTop: -4,
    marginBottom: 12,
    marginLeft: 8,
  },
  saveButton: {
    width: 230,
    alignSelf: 'center',
    marginTop: 24,
    marginBottom: 12,
  },
  successIcon: {
    width: 64,
    height: 64,
  },
});
