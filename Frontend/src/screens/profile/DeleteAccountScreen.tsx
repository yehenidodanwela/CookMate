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
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Image,
  ScrollView,
  Keyboard,
  TouchableWithoutFeedback,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AppButton from '../../components/common/AppButton';
import AlertModal from '../../components/common/AlertModal';
import BottomNav from '../../components/common/BottomNav';
import { colors } from '../../styles/colors';
import { auth } from '../../services/firebase';
import { EmailAuthProvider, reauthenticateWithCredential, signOut } from 'firebase/auth';
import { removeToken } from '../../services/tokenStorage';
import { deleteAccount } from '../../services/authService';

interface DeleteAccountScreenProps {
  onNavigate?: (screen: string) => void;
}

const emailRegex = /\S+@\S+\.\S+/;

const DeleteAccountScreen: React.FC<DeleteAccountScreenProps> = ({ onNavigate }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showCredentialError, setShowCredentialError] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [focusedField, setFocusedField] = useState<'email' | 'password' | null>(null);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const [activeTab, setActiveTab] = useState('Profile');

  const isValidCredentialShape = emailRegex.test(email.trim()) && password.trim().length >= 6;

  useEffect(() => {
    const showSubscription = Keyboard.addListener('keyboardDidShow', () => setIsKeyboardVisible(true));
    const hideSubscription = Keyboard.addListener('keyboardDidHide', () => setIsKeyboardVisible(false));

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteAccount = async () => {
    if (!isValidCredentialShape) {
      setShowCredentialError(true);
      return;
    }

    setShowCredentialError(false);
    setDeleteError(null);
    setIsDeleting(true);

    const currentUser = auth.currentUser;
    if (!currentUser) {
      setDeleteError('Unable to authenticate. Please sign in again.');
      setIsDeleting(false);
      return;
    }

    try {
      const credential = EmailAuthProvider.credential(email.trim(), password);
      await reauthenticateWithCredential(currentUser, credential);

      const token = await currentUser.getIdToken(true);
      await deleteAccount(token);

      await signOut(auth);
      await removeToken();

      setShowSuccessModal(true);
    } catch (error) {
      console.error('Delete account error:', error);
      setDeleteError('Failed to delete account. Please check your credentials and try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => {
                playTapSound();
                setTimeout(() => onNavigate?.('Profile'), 120);
              }}
              accessibilityRole="button"
              accessibilityLabel="Go back to profile"
            >
              <MaterialCommunityIcons name="chevron-left" size={30} color={colors.headings} />
            </TouchableOpacity>

            <Text style={styles.title}>Delete Account</Text>
            <View style={styles.headerSpacer} />
          </View>

          <View style={styles.content}>
            <Text style={styles.heading}>Confirm Your Identity</Text>
            <Text style={styles.subheading}>
              Please enter your email and password to permanently delete your account. This helps us ensure it&apos;s really you.
            </Text>

            <TextInput
              style={[styles.input, focusedField === 'email' && styles.inputFocused]}
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (showCredentialError) {
                  setShowCredentialError(false);
                }
              }}
              onFocus={() => setFocusedField('email')}
              onBlur={() => setFocusedField(null)}
              placeholder="Email"
              placeholderTextColor={colors.placeholdersAndMutedText}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <TextInput
              style={[styles.input, focusedField === 'password' && styles.inputFocused]}
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (showCredentialError) {
                  setShowCredentialError(false);
                }
              }}
              onFocus={() => setFocusedField('password')}
              onBlur={() => setFocusedField(null)}
              placeholder="Password"
              placeholderTextColor={colors.placeholdersAndMutedText}
              secureTextEntry
            />

            {showCredentialError && (
              <Text style={styles.errorText}>Incorrect username or password.</Text>
            )}
            {deleteError ? (
              <Text style={styles.errorText}>{deleteError}</Text>
            ) : null}
          </View>

          {!isKeyboardVisible && (
            <View style={styles.deleteButtonContainer}>
              <AppButton
                title={isDeleting ? 'Deleting...' : 'Delete Account'}
                onPress={handleDeleteAccount}
                style={styles.deleteButton}
                disabled={isDeleting}
              />
            </View>
          )}
        </ScrollView>

        <AlertModal
          visible={showSuccessModal}
          title="Account Deleted!"
          message="Your account and all associated data have been permanently deleted. We&apos;re sorry to see you go!"
          icon={(
            <Image
              source={require('../../assets/images/icons/Success.png')}
              style={styles.successIcon}
              resizeMode="contain"
            />
          )}
          onClose={() => setShowSuccessModal(false)}
          onConfirm={() => {
            setShowSuccessModal(false);
            onNavigate?.('Welcome');
          }}
          confirmButtonText="Continue"
        />

        {!isKeyboardVisible && (
          <BottomNav
            activeTab={activeTab}
            onTabPress={setActiveTab}
            onNavigate={onNavigate}
          />
        )}
      </View>
    </TouchableWithoutFeedback>
  );
};

export default DeleteAccountScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9F7F2',
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 20,
    marginTop: '12%',
    marginBottom: '10%',
  },
  backButton: {
    width: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.headings,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 32,
  },
  content: {
    paddingHorizontal: 22,
  },
  heading: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.headings,
    marginBottom: 8,
    width: '88%',
    alignSelf: 'center',
  },
  subheading: {
    fontSize: 14,
    color: colors.bodyText,
    lineHeight: 20,
    marginBottom: 24,
    width: '88%',
    alignSelf: 'center',
    textAlign: 'left',
  },
  input: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#E4E2DE',
    borderRadius: 15,
    paddingHorizontal: 16,
    paddingVertical: 16,
    height: 50,
    fontSize: 16,
    color: colors.headings,
    marginBottom: '7%',
    width: '88%',
    alignSelf: 'center',
  },
  inputFocused: {
    borderColor: '#FD7E0F',
    borderWidth: 2,
  },
  errorText: {
    color: '#e74c3c',
    fontSize: 14,
    marginTop: '-5%',
    marginBottom: '2%',
    marginLeft: '6%',
  },
  deleteButtonContainer: {
    marginTop: 'auto',
    marginBottom: 70,
    alignItems: 'center',
  },
  deleteButton: {
    width: '60%',
    alignSelf: 'center',
  },
  successIcon: {
    width: 64,
    height: 64,
  },
});
