import AppButton from '../../components/common/AppButton';
import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import {typography} from '../../themes';
import {colors} from '../../styles/colors';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../../services/api';

type ForgotPassword2ScreenProps = {
  onNavigate?: (screen: string, data?: any) => void;
};

const ForgotPassword2Screen = ({onNavigate}: ForgotPassword2ScreenProps) => {
  const [email, setEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    // Load last entered email (if any) so we can resend
    void (async () => {
      const stored = await AsyncStorage.getItem('forgotPasswordEmail');
      if (stored) {
        setEmail(stored);
      }
    })();
  }, []);

  const handleResend = async () => {
    if (!email) {
      setMessage('No email saved. Please go back and enter your email.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/api/auth/forgot-password', { email });
      setMessage('Verification email resent. Please check your inbox.');
    } catch (error: any) {
      setMessage('Failed to resend email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = async () => {
    const code = resetCode.trim();
    if (!/^[0-9]{6}$/.test(code)) {
      setMessage('Please enter the 6-digit code from the email.');
      return;
    }

    if (!email) {
      setMessage('No email saved. Please go back and enter your email.');
      return;
    }

    setLoading(true);
    setMessage('');
    
    try {
      await api.post('/api/auth/verify-reset-code', { email, code });
      onNavigate?.('NewPassword', { resetCode: code });
    } catch (error: any) {
      const serverMessage = error?.response?.data?.message;
      setMessage(serverMessage || 'Invalid or expired code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Top bar */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => onNavigate?.('ForgotPassword1')}>
          <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>

        <Text style={[styles.headerTitle,typography.h3]}>Forgot Your Password?</Text>
      </View>

      <View style={styles.textSection}>
        <Text style={styles.title}>Check your email</Text>
        <Text style={styles.subtitle}>
          A 6-digit reset code has been sent to your email address.
        </Text>
        {email ? <Text style={styles.emailText}>{email}</Text> : null}
        {message ? <Text style={styles.messageText}>{message}</Text> : null}
      </View>

      <View style={styles.resetCodeSection}>
        <Text style={styles.subtitle}>Enter the 6-digit code from the email:</Text>
        <TextInput
          style={[
            styles.input,
            resetCode ? styles.inputFocused : undefined,
            message ? styles.inputError : undefined,
          ]}
          placeholder="Reset code"
          placeholderTextColor="#A0A0A0"
          value={resetCode}
          onChangeText={(value) => setResetCode(value)}
          autoCapitalize="none"
          underlineColorAndroid="transparent"
        />
      </View>

      <View style={styles.text}>
        <Text style={styles.text1}>Didn't receive the email?</Text>
        <TouchableOpacity activeOpacity={0.6} onPress={handleResend}>
          {loading ? (
            <ActivityIndicator size="small" color="#FD7E0F" />
          ) : (
            <Text style={styles.text2}>Resend</Text>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.bottomSection}>
        <AppButton
          style={styles.continueButton}
          onPress={handleContinue}
          title={loading ? "Verifying..." : "Continue"}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F3EE',
    // Removed horizontal padding for full-width layout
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
  emailText: {
    fontSize: 14,
    color: '#222',
    marginTop: 10,
    fontWeight: '600',
  },
  messageText: {
    fontSize: 14,
    color: colors.bodyText,
    marginTop: 8,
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

  resetCodeSection: {
    width: '80%',
    alignSelf: 'center',
    marginTop: 16,
    marginBottom: 16,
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


text:{
    
    alignSelf: 'center',
    alignItems:'center',
    marginTop: '5%'
},
text1:{
    fontSize:15,
    color:colors.bodyText,
    alignSelf:'center',
},

text2:{
    fontWeight:'bold',
    color:colors.bodyText,
    fontSize:15,
    alignSelf:'center',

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

export default ForgotPassword2Screen;