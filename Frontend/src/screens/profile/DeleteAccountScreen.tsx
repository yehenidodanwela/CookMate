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
import { EmailAuthProvider, reauthenticateWithCredential, signOut } from 'firebase/auth';
import { auth } from '../../services/firebase';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../../services/api';

interface DeleteAccountScreenProps {
  onNavigate?: (screen: string) => void;
}

const emailRegex = /\S+@\S+\.\S+/;

const DeleteAccountScreen: React.FC<DeleteAccountScreenProps> = ({ onNavigate }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showCredentialError, setShowCredentialError] = useState(false);
  const [credentialErrorMessage, setCredentialErrorMessage] = useState('Incorrect email or password.');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [focusedField, setFocusedField] = useState<'email' | 'password' | null>(null);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const [activeTab, setActiveTab] = useState('Profile');
  const [loading, setLoading] = useState(false);

  const isValidCredentialShape = emailRegex.test(email.trim()) && password.trim().length >= 6;

  useEffect(() => {
    const showSubscription = Keyboard.addListener('keyboardDidShow', () => setIsKeyboardVisible(true));
    const hideSubscription = Keyboard.addListener('keyboardDidHide', () => setIsKeyboardVisible(false));
    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  const handleDeleteAccount = async () => {
    if (!isValidCredentialShape) {
      setCredentialErrorMessage('Please enter a valid email and password.');
      setShowCredentialError(true);
      return;
    }

    setLoading(true);
    setShowCredentialError(false);

    try {
      // Step 1 — Reauthenticate with Firebase
      const user = auth.currentUser;
      if (!user) {
        setCredentialErrorMessage('Session expired. Please sign in again.');
        setShowCredentialError(true);
        setLoading(false);
        return;
      }

      try {
        const credential = EmailAuthProvider.credential(email.trim(), password);
        await reauthenticateWithCredential(user, credential);
      } catch (error: any) {
        setCredentialErrorMessage('Incorrect email or password. Please try again.');
        setShowCredentialError(true);
        setLoading(false);
        return;
      }

      // Step 2 — Delete account via backend
      const idToken = await AsyncStorage.getItem('idToken');
      await api.delete('/api/auth/account', {
        headers: { Authorization: `Bearer ${idToken}` },
      });

      // Step 3 — Sign out and clear storage
      await signOut(auth);
      await AsyncStorage.removeItem('idToken');
      await AsyncStorage.removeItem('uid');

      setShowSuccessModal(true);

    } catch (error: any) {
      const message = error.response?.data?.message;
      if (message) {
        setCredentialErrorMessage(message);
      } else if (!error.response) {
        setCredentialErrorMessage('No internet connection. Please check your connection.');
      } else {
        setCredentialErrorMessage('Something went wrong. Please try again.');
      }
      setShowCredentialError(true);
    } finally {
      setLoading(false);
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
              Please enter your email and password to permanently delete your account. This helps us ensure it's really you.
            </Text>

            <TextInput
              style={[styles.input, focusedField === 'email' && styles.inputFocused]}
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (showCredentialError) setShowCredentialError(false);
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
                if (showCredentialError) setShowCredentialError(false);
              }}
              onFocus={() => setFocusedField('password')}
              onBlur={() => setFocusedField(null)}
              placeholder="Password"
              placeholderTextColor={colors.placeholdersAndMutedText}
              secureTextEntry
            />

            {showCredentialError && (
              <Text style={styles.errorText}>{credentialErrorMessage}</Text>
            )}
          </View>

          {!isKeyboardVisible && (
            <View style={styles.deleteButtonContainer}>
              <AppButton
                title={loading ? 'Deleting...' : 'Delete Account'}
                onPress={handleDeleteAccount}
                style={styles.deleteButton}
                disabled={loading}
              />
            </View>
          )}
        </ScrollView>

        <AlertModal
          visible={showSuccessModal}
          title="Account Deleted!"
          message="Your account and all associated data have been permanently deleted."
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
            onNavigate?.('CreateAnAccount');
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