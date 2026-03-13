import React, { useState } from 'react';
import {View,Text,TextInput,TouchableOpacity,StyleSheet,SafeAreaView,} from 'react-native';
import {typography} from '../../themes';
import AppButton from '../../components/common/AppButton';
import {colors} from '../../styles/colors';

type SignInScreenProps = {
  onNavigate: (screen: string, data?: any) => void;
};

const SignInScreen = ({ onNavigate }: SignInScreenProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  //Used to highlight the selected input
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const [errorMessage, setErrorMessage] = useState('');
    

  const handleSignIn = () => {
  if (!email.trim() || !password.trim()) {
    setErrorMessage('Please fill all fields');
    return;
  }

  if (email === 'test@gmail.com' && password === '123456') {
    setErrorMessage('');
    onNavigate('SensorAD');
  } else {
    setErrorMessage('Incorrect username or password');
  }
};

  return (
    <SafeAreaView style={styles.container}>
      {/* Top section */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => onNavigate?.('SignUp')}>
          <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>

        <Text style={[styles.headerTitle,typography.h2]}>Sign In</Text>
      </View>

      {/* Welcome text */}
      <View style={styles.textContainer}>
        <Text style={[styles.welcomeTitle]}>Welcome Back!</Text>
        <Text style={styles.subtitle}>
          Enter your details below — let’s create something tasty today.
        </Text>
      </View>

      {/* Form */}
      <View style={styles.formContainer}>
        <TextInput
          style={[
            styles.input,
            focusedField === 'email' && styles.inputFocused
          ]}
      
          placeholder="Email"
          placeholderTextColor="#9A9A9A"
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
          placeholderTextColor="#9A9A9A"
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

       
        <Text 
            style={styles.forgotContainer} 
            onPress={() => onNavigate('ForgotPassword1')}
        >  Forgot password?</Text>
      </View>

      {/* Bottom section */}
      <View style={styles.bottomContainer}>
        <AppButton 
          style={styles.signInButton} 
          title="Sign In"
          onPress={handleSignIn}
        />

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
    marginTop: '10%',
    marginBottom: 40,
  },

  backButton: {
    position: 'absolute',
    left: 0,
    zIndex: 1,
    padding: 4,
    marginLeft: '8%',
  },

  backArrow: {
    fontSize: 28,
    color: '#222',
    
  },

  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 22,
    fontWeight: 'bold',
    color: '#222',
    
  },

  textContainer: {
    marginLeft: '10%',
    alignSelf: 'center',
    marginBottom: '10%'
  },

  welcomeTitle: {
    fontSize: 20,
    fontWeight: '500',
    color: '#222',
    marginBottom: 10,
  },

  subtitle: {
    fontSize: 16,
    color: '#7A7A7A',
    lineHeight: 22,
    width: '90%',
  },

  formContainer: {
    marginTop: 10,
    width: '80%',
    alignSelf: 'center'
    
  },

  input: {
    width: '100%',
    height: 56,
    borderWidth: 1,
    borderColor: '#D9D9D9',
    borderRadius: 16,
    backgroundColor: 'white',
    paddingHorizontal: 18,
    fontSize: 16,
    color: '#222',
    marginBottom: 15,
    outlineStyle: 'none'  //if nott he outline border would be black when focused
  },

  inputFocused: {
      borderColor: '#FD7E0F',
      borderWidth: 1.5,
  },

  errorText: {
    color: '#F04A4A',
    fontSize: 16,
    marginLeft: 6,
    marginBottom: 12,
  },

  forgotContainer: {
    alignSelf: 'flex-end',
    marginTop: '5%',
    color: colors.bodyText,
    fontSize: 15
  },


  bottomContainer: {
    flex: 1,
    alignSelf: 'center',
    paddingBottom: '20%',
    justifyContent: 'flex-end'
  },

  signInButton: {
    width: '80%',
    alignSelf: 'center',
    marginBottom: 16,
  },

  signupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    fontSize:16,
    
  },

  signupText: {
    
    color: colors.bodyText,
  },

  signupLink: {
    fontWeight: '700',
    color: colors.bodyText,
  },

 
});