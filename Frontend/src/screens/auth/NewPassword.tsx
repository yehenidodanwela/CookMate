import AppButton from '../../components/common/AppButton';
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image, SafeAreaView, ActivityIndicator } from 'react-native';
import { typography } from '../../themes';
import AlertModal from '../../components/common/AlertModal';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../../services/api';

type NewPasswordScreenProps = {
  onNavigate?: (screen: string) => void;
  resetCode?: string;
};

const NewPasswordScreen = ({ onNavigate, resetCode }: NewPasswordScreenProps) => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [confirmPasswordError, setConfirmPasswordError] = useState('');
  const [showAlert, setShowAlert] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const validatePasswords = (password1: string, password2: string) => {
    let message = '';
    if (!password1.trim() || !password2.trim()) {
      message = 'Please fill in both fields';
    } else if (password1 !== password2) {
      message = 'Passwords do not match!';
    }
    setConfirmPasswordError(message);
    return message === '';
  };

  const handleSavePassword = async () => {
    const isValid = validatePasswords(newPassword, confirmPassword);
    if (!isValid) return;

    if (!resetCode) {
      setErrorMessage('Missing reset code. Please go back and enter the 6-digit code.');
      return;
    }

    setLoading(true);
    setErrorMessage('');

    try {
      const email = (await AsyncStorage.getItem('forgotPasswordEmail')) ?? '';
      if (!email) {
        setErrorMessage('Missing email. Please go back and request a new code.');
        setLoading(false);
        return;
      }

      await api.post('/api/auth/reset-password', {
        email,
        code: resetCode,
        newPassword,
      });

      setShowAlert(true);
    } catch (error: any) {
      const message = error?.response?.data?.message;
      setErrorMessage(
        message || 'Failed to reset password. Please check your code and try again.'
      );
      console.error('Password reset error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Top bar */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => onNavigate?.('ForgotPassword2')}>
          <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, typography.h3]}>Create a new password</Text>
      </View>

      {/* Text section */}
      <View style={styles.textSection}>
        <Text style={styles.title}>Set your new password</Text>
        <Text style={styles.subtitle}>
          Enter and confirm your new password.
        </Text>
      </View>

      {/* New password field */}
      <TextInput
        style={[
          styles.input,
          focusedField === 'newPassword' && styles.inputFocused,
        ]}
        placeholder="New Password"
        placeholderTextColor="#A0A0A0"
        value={newPassword}
        onChangeText={(value) => {
          setNewPassword(value);
          if (confirmPasswordError) setConfirmPasswordError('');
        }}
        secureTextEntry
        autoCapitalize="none"
        underlineColorAndroid="transparent"
        onFocus={() => setFocusedField('newPassword')}
        onBlur={() => setFocusedField(null)}
      />

      {/* Confirm password field */}
      <TextInput
        style={[
          styles.input,
          focusedField === 'confirmPassword' && styles.inputFocused,
          confirmPasswordError === 'Passwords do not match!' && styles.inputError,
        ]}
        placeholder="Confirm Password"
        placeholderTextColor="#A0A0A0"
        value={confirmPassword}
        onChangeText={(value) => {
          setConfirmPassword(value);
          validatePasswords(newPassword, value);
        }}
        secureTextEntry
        autoCapitalize="none"
        underlineColorAndroid="transparent"
        onFocus={() => setFocusedField('confirmPassword')}
        onBlur={() => setFocusedField(null)}
      />

      {confirmPasswordError ? (
        <Text style={styles.errorText}>{confirmPasswordError}</Text>
      ) : null}

      {errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}

      {/* Button */}
      <View style={styles.bottomSection}>
        <AppButton
          style={styles.continueButton}
          onPress={handleSavePassword}
          title={loading ? 'Saving...' : 'Save Password'}
          playClickSound={!loading}
        />
      </View>

      {/* Alert Modal */}
      <AlertModal
        visible={showAlert}
        title="Congratulations!"
        message="Your password has been reset successfully."
        icon={
          <Image
            source={require('../../assets/images/icons/success.png')}
            style={{ width: 80, height: 80 }}
            resizeMode="contain"
          />
        }
        onClose={() => setShowAlert(false)}
        onConfirm={() => {
          setShowAlert(false);
          onNavigate?.('SignIn');
        }}
        confirmButtonText="Continue"
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F3EE',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: '16%',
    marginBottom: '10%',
  },
  backArrow: {
    fontSize: 28,
    color: '#222',
    marginRight: 20,
  },
  backButton: {
    position: 'absolute',
    left: 0,
    zIndex: 1,
    padding: 4,
    marginLeft: '8%',
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    color: '#222',
  },
  textSection: {
    alignSelf: 'flex-start',
    marginLeft: '10%',
    marginBottom: '10%',
    width: '80%',
  },
  title: {
    fontSize: 20,
    fontWeight: '500',
    color: '#222',
    marginBottom: 10,
    textAlign: 'left',
    alignSelf: 'flex-start',
    marginLeft: 0,
  },
  subtitle: {
    fontSize: 16,
    color: '#7A7A7A',
    lineHeight: 22,
    width: '100%',
    textAlign: 'left',
  },
  input: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#E4E2DE',
    borderRadius: 15,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 16,
    marginBottom: '7%',
    width: '80%',
    alignSelf: 'center',
    height: 50,
  },
  inputFocused: {
    borderColor: '#FD7E0F',
    borderWidth: 2,
  },
  inputError: {
    borderColor: '#e74c3c',
  },
  errorText: {
    color: '#e74c3c',
    fontSize: 14,
    marginTop: '-5%',
    marginBottom: '2%',
    marginLeft: '10%',
  },
  bottomSection: {
    flex: 1,
    justifyContent: 'flex-end',
    alignSelf: 'center',
    paddingBottom: 55,
  },
  continueButton: {
    width: '60%',
    alignSelf: 'center',
    marginBottom: 24,
  },
});

export default NewPasswordScreen;