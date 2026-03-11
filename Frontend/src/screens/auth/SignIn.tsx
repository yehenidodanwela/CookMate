import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';

type SignInScreenProps = {
  onNavigate?: (screen: string) => void;
};

const SignInScreen = ({ onNavigate }: SignInScreenProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSignIn = () => {
    // Add your sign in logic here
    console.log('Signing in with:', email, password);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Top section */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton}>
          <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Sign In</Text>
      </View>

      {/* Welcome text */}
      <View style={styles.textContainer}>
        <Text style={styles.welcomeTitle}>Welcome Back!</Text>
        <Text style={styles.subtitle}>
          Enter your details below — let’s create something tasty today.
        </Text>
      </View>

      {/* Form */}
      <View style={styles.formContainer}>
        <TextInput
          style={styles.inputActive}
          placeholder="Email"
          placeholderTextColor="#9A9A9A"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="#9A9A9A"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <Text style={styles.errorText}>Incorrect username or password.</Text>

        <TouchableOpacity style={styles.forgotContainer}>
          <Text style={styles.forgotText}>Forgot Password?</Text>
        </TouchableOpacity>
      </View>

      {/* Bottom section */}
      <View style={styles.bottomContainer}>
        <TouchableOpacity style={styles.signInButton} onPress={handleSignIn}>
          <Text style={styles.signInButtonText}>Sign In</Text>
        </TouchableOpacity>

        <View style={styles.signupRow}>
          <Text style={styles.signupText}>Don’t have an account? </Text>
          <TouchableOpacity onPress={() => onNavigate?.('SignUp')}>
            <Text style={styles.signupLink}>Sign Up</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default SignInScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F3EE',
    paddingHorizontal: 24,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 40,
  },

  backButton: {
    position: 'absolute',
    left: 0,
    zIndex: 1,
    padding: 4,
  },

  backArrow: {
    fontSize: 28,
    color: '#222',
  },

  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 24,
    fontWeight: '700',
    color: '#222',
  },

  textContainer: {
    marginBottom: 30,
  },

  welcomeTitle: {
    fontSize: 30,
    fontWeight: '700',
    color: '#222',
    marginBottom: 10,
  },

  subtitle: {
    fontSize: 15,
    color: '#7A7A7A',
    lineHeight: 22,
    width: '90%',
  },

  formContainer: {
    marginTop: 10,
  },

  inputActive: {
    width: '100%',
    height: 56,
    borderWidth: 1.5,
    borderColor: '#FF8A00',
    borderRadius: 16,
    backgroundColor: '#F6F3EE',
    paddingHorizontal: 18,
    fontSize: 16,
    color: '#222',
    marginBottom: 20,
  },

  input: {
    width: '100%',
    height: 56,
    borderWidth: 1,
    borderColor: '#D9D9D9',
    borderRadius: 16,
    backgroundColor: '#F8F8F8',
    paddingHorizontal: 18,
    fontSize: 16,
    color: '#222',
    marginBottom: 8,
  },

  errorText: {
    color: '#F04A4A',
    fontSize: 13,
    marginLeft: 6,
    marginBottom: 12,
  },

  forgotContainer: {
    alignSelf: 'flex-end',
  },

  forgotText: {
    fontSize: 13,
    color: '#A7A7A7',
  },

  bottomContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 35,
  },

  signInButton: {
    width: '72%',
    height: 56,
    backgroundColor: '#FF8800',
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },

  signInButtonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
  },

  signupRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  signupText: {
    fontSize: 14,
    color: '#7A7A7A',
  },

  signupLink: {
    fontSize: 14,
    fontWeight: '700',
    color: '#222',
  },
});