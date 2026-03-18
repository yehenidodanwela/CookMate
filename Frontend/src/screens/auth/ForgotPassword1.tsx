import AppButton from '../../components/common/AppButton';
import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import {typography} from '../../themes';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../../services/api';

type ForgotPassword1ScreenProps = {
  onNavigate?: (screen: string) => void;
};

const emailRegex = /\S+@\S+\.\S+/;



const ForgotPassword1Screen = ({onNavigate}: ForgotPassword1ScreenProps) => {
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

  const handleContinue = async () => {
    const isValid = validateEmail(email);
    if (!isValid) return;

    setLoading(true);
    try {
      await api.post('/api/auth/forgot-password', { email });

      // Store email for the next step (resend / reset password)
      await AsyncStorage.setItem('forgotPasswordEmail', email);
      onNavigate?.('ForgotPassword2');
    } catch (error: any) {
      console.error("ForgotPassword1 error:", error);
      const serverMessage = error?.response?.data?.message;
      const displayMessage =
        serverMessage ||
        error?.message ||
        'Unable to request reset code. Please check your connection and try again.';
      setEmailError(displayMessage);
    } finally {
      setLoading(false);
    }
  };
  return (
    <SafeAreaView style={styles.container}>
      {/* Top bar */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} activeOpacity={0.6} onPress={() => onNavigate?.('SignIn')}>
          <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>

        <Text style={[typography.h2, styles.headerTitle]}>Forgot your Password?</Text>
      </View>

      {/* Text section */}
      <View style={styles.textSection}>
        <Text style={styles.title}>Hello There!</Text>
        <Text style={styles.subtitle}>
          Enter your email address. We will send you a six-digit code via email.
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

      {emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}

      {/* Button */}
      <View style={styles.bottomSection}>
        <AppButton
          style={styles.continueButton}
          onPress={handleContinue}
          title={loading ? 'Sending...' : 'Continue'}
          playClickSound={!loading}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F3EE',
    // No horizontal padding for full-width layout
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: '16%',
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
    outlineStyle: 'none',
    height: 50,
  },

  inputFocused: {
    borderColor: '#FD7E0F',
    borderWidth: 2,
  },

  inputError: {
  borderColor: 'red',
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

export default ForgotPassword1Screen;