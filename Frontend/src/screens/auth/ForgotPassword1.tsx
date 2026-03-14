import AppButton from '../../components/common/AppButton';
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { typography } from '../../themes';
import api from '../../services/api';
import { getAuth, sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../../services/firebase';

type ForgotPassword1ScreenProps = {
  onNavigate?: (screen: string) => void;
};

const emailRegex = /\S+@\S+\.\S+/;

const ForgotPassword1Screen = ({ onNavigate }: ForgotPassword1ScreenProps) => {
  const [email, setEmail] = useState('');
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [emailError, setEmailError] = useState('');
  const [loading, setLoading] = useState(false);

  const validateEmail = (value: string) => {
    let message = '';
    if (!value.trim()) {
      message = 'Email is required!';
    } else if (!emailRegex.test(value)) {
      message = 'Valid email required!';
    }
    setEmailError(message);
    return message === '';
  };

  /*const handleContinue = async () => {
    const isValid = validateEmail(email);
    if (!isValid) return;

    setLoading(true);
    try {
      await api.post('/api/auth/forgot-password', { email });
      // Always navigate to next screen regardless of whether email exists
      // This prevents email enumeration — user should not know if email is registered
      onNavigate?.('ForgotPassword2');
    } catch (error: any) {
      const status = error.response?.status;
      if (status === 0 || !error.response) {
        setEmailError('No internet connection. Please check your connection.');
      } else {
        // Still navigate — backend always returns 200 for security
        onNavigate?.('ForgotPassword2');
      }
    } finally {
      setLoading(false);
    }
  };*/
  const handleContinue = async () => {
  const isValid = validateEmail(email);
  if (!isValid) return;

  setLoading(true);
  try {
    await sendPasswordResetEmail(auth, email);
    onNavigate?.('ForgotPassword2');
  } catch (error: any) {
    const code = error?.code;
    if (code === 'auth/network-request-failed') {
      setEmailError('No internet connection. Please check your connection.');
    } else {
      // Always navigate — never reveal if email exists
      onNavigate?.('ForgotPassword2');
    }
  } finally {
    setLoading(false);
  }
};

  return (
    <SafeAreaView style={styles.container}>
      {/* Top bar */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => onNavigate?.('SignIn')}>
          <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Forgot Your Password?</Text>
      </View>

      {/* Text section */}
      <View style={styles.textSection}>
        <Text style={styles.title}>Hello There!</Text>
        <Text style={styles.subtitle}>
          Enter your email address. We will send you a password reset link.
        </Text>
      </View>

      {/* Email field */}
      <TextInput
        style={[
          styles.input,
          focusedField === 'email' && styles.inputFocused,
          !!emailError && styles.inputError,
        ]}
        placeholder="Email"
        placeholderTextColor="#A0A0A0"
        value={email}
        onChangeText={(value) => {
          setEmail(value);
          validateEmail(value);
        }}
        keyboardType="email-address"
        autoCapitalize="none"
        underlineColorAndroid="transparent"
        onFocus={() => setFocusedField('email')}
        onBlur={() => setFocusedField(null)}
      />

      {emailError ? (
        <Text style={styles.errorText}>{emailError}</Text>
      ) : null}

      {/* Button */}
      <View style={styles.bottomSection}>
        <AppButton
          style={styles.continueButton}
          onPress={handleContinue}
          title={loading ? 'Sending...' : 'Continue'}
          disabled={loading}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F3EE',
    paddingHorizontal: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: '10%',
    marginBottom: 40,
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
    fontSize: 22,
    fontWeight: 'bold',
    color: '#222',
  },
  textSection: {
    marginLeft: '10%',
    alignSelf: 'center',
    marginBottom: '10%',
  },
  title: {
    fontSize: 20,
    fontWeight: '500',
    color: '#222',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 15,
    color: '#7A7A7A',
    lineHeight: 22,
    width: '90%',
  },
  input: {
    width: '80%',
    height: 56,
    backgroundColor: '#FAFAFA',
    borderWidth: 1,
    borderColor: '#D9D9D9',
    borderRadius: 16,
    paddingHorizontal: 18,
    fontSize: 15,
    color: '#222',
    alignSelf: 'center',
  },
  inputFocused: {
    borderColor: '#FF8A00',
    borderWidth: 1.5,
  },
  inputError: {
    borderColor: 'red',
  },
  errorText: {
    color: 'red',
    fontSize: 15,
    marginTop: 6,
    marginLeft: '10%',
  },
  bottomSection: {
    flex: 1,
    justifyContent: 'flex-end',
    alignSelf: 'center',
    paddingBottom: 55,
  },
  continueButton: {
    width: '120%',
    alignSelf: 'center',
    marginBottom: 24,
  },
});

export default ForgotPassword1Screen;