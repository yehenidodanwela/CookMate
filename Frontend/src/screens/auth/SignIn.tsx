import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, Alert } from 'react-native';
import { typography } from '../../themes';
import AppButton from '../../components/common/AppButton';
import { colors } from '../../styles/colors';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../../services/firebase';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { saveToken } from '../../services/tokenStorage';

type SignInScreenProps = {
  onNavigate: (screen: string, data?: any) => void;
};

const SignInScreen = ({ onNavigate }: SignInScreenProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  //Used to highlight the selected input
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const [errorMessage, setErrorMessage] = useState('');

  const handleSignIn = async () => {
    if (!email.trim() || !password.trim()) {
      setErrorMessage('Please fill in all fields.');
      return;
    }

    try {
      // Sign in with Firebase directly to get ID token
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const idToken = await userCredential.user.getIdToken();

      // Save token for future API calls
      await saveToken(idToken);
      await AsyncStorage.setItem('uid', userCredential.user.uid);

      setErrorMessage('');
      onNavigate('SensorAD');

    } catch (error: any) {
      const code = error?.code;

      if (
        code === 'auth/user-not-found' ||
        code === 'auth/wrong-password' ||
        code === 'auth/invalid-credential'
      ) {
        setErrorMessage('Incorrect email or password. Please try again.');
      } else if (code === 'auth/too-many-requests') {
        setErrorMessage('Too many attempts. Please try again later.');
      } else if (code === 'auth/network-request-failed') {
        setErrorMessage('No internet connection. Please check your connection.');
      } else {
        setErrorMessage('Something went wrong. Please try again.');
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerRow}>
        <TouchableOpacity style={styles.headerSide} onPress={() => onNavigate('SignUp')}>
          <Text style={styles.backArrow}>{'‹'}</Text>
        </TouchableOpacity>
        <Text style={[typography.h2, styles.headerTitle]}>Sign In</Text>
        <View style={styles.headerSide} />
      </View>

      <View style={styles.textContainer}>
        <Text style={styles.welcomeTitle}>Welcome Back!</Text>
        <Text style={styles.subtitle}>
          Enter your details below — let’s create something tasty today.
        </Text>
      </View>

      <View style={styles.formContainer}>
        <TextInput
          style={[
            styles.input,
            focusedField === 'email' && styles.inputFocused
          ]}
          placeholder="Email"
          placeholderTextColor="#A0A0A0"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          onFocus={() => setFocusedField('email')}
          onBlur={() => setFocusedField(null)}
          underlineColorAndroid="transparent"
        />
        <TextInput
          style={[
            styles.input,
            focusedField === 'password' && styles.inputFocused
          ]}
          placeholder="Password"
          placeholderTextColor="#A0A0A0"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          onFocus={() => setFocusedField('password')}
          onBlur={() => setFocusedField(null)}
          underlineColorAndroid="transparent"
        />
        {errorMessage ? (
          <Text style={styles.errorText}>{errorMessage}</Text>
        ) : null}
        <TouchableOpacity activeOpacity={0.6} onPress={() => onNavigate('ForgotPassword1')}>
          <Text style={styles.forgotContainer}>Forgot password?</Text>
        </TouchableOpacity>
      </View>

      {/* Spacer to push the sign in button and sign up text to the bottom */}
      <View style={{ flex: 1 }} />

      <AppButton
        style={styles.button}
        title="Sign In"
        textStyle={styles.createButtonText}
        onPress={handleSignIn}
      />

      <View style={{ alignItems: 'center', marginTop: '10%', marginBottom: 30, flexDirection: 'row', justifyContent: 'center' }}>
        <Text style={styles.baseText}>Don’t have an account?</Text>
        <TouchableOpacity activeOpacity={0.6} onPress={() => onNavigate('SignUp')}>
          <Text style={[styles.signIn, styles.linkAlign]}> Sign Up</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default SignInScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9F7F2',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 20,
    marginTop: '12%',
    marginBottom: '10%',
  },
  headerSide: {
    width: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backArrow: {
    fontSize: 32,
    color: '#000',
  },
  headerTitle: {
    textAlign: 'center',
  },
  textContainer: {
    alignSelf: 'flex-start',
    marginLeft: '10%',
    marginBottom: '10%',
    width: '80%',
  },
  welcomeTitle: {
    fontSize: 20,
    fontWeight: '500',
    color: '#222',
    marginBottom: 10,
    textAlign: 'left',
  },
  subtitle: {
    fontSize: 16,
    color: '#7A7A7A',
    lineHeight: 22,
    width: '100%',
    textAlign: 'left',
  },
  formContainer: {
    marginTop: 10,
    width: '80%',
    alignSelf: 'center',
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
    width: '100%',
    alignSelf: 'center',
    outlineStyle: 'none',
    height: 50,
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
    marginLeft: '10%',
  },
  forgotContainer: {
    alignSelf: 'flex-end',
    marginTop: '2%',
    color: colors.bodyText,
    fontSize: 15,
    marginBottom: 10,
  },
  signInButton: {
    width: '80%',
    alignSelf: 'center',
    marginTop: 10,
  },
  button: {
    alignSelf: 'center',
    marginTop: '20%',
    width: '60%',
  },
  createButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  baseText: {
    fontSize: 14,
    color: '#6D6D6D',
  },
  signIn: {
    color: '#6D6D6D',
    fontWeight: 'bold',
    // Removed underline for Sign Up link
  },
  linkAlign: {
    marginTop: 2,
  },
});