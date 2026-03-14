import AppButton from '../../components/common/AppButton';
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { typography } from '../../themes';
import { colors } from '../../styles/colors';

type ForgotPassword2ScreenProps = {
  onNavigate?: (screen: string) => void;
};

const ForgotPassword2Screen = ({ onNavigate }: ForgotPassword2ScreenProps) => {
  return (
    <SafeAreaView style={styles.container}>
      {/* Top bar */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => onNavigate?.('ForgotPassword1')}>
          <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, typography.h3]}>Forgot Your Password?</Text>
      </View>

      {/* Text section */}
      <View style={styles.textSection}>
        <Text style={styles.title}>Check your email</Text>
        <Text style={styles.subtitle}>
          We've sent a password reset link to your email address. Please check your inbox and follow the instructions to reset your password.
        </Text>
        <Text style={styles.subtitleNote}>
          The link will expire in 1 hour.
        </Text>
      </View>

      {/* Resend note */}
      <View style={styles.resendContainer}>
        <Text style={styles.text1}>Didn't receive the email? </Text>
        <TouchableOpacity onPress={() => onNavigate?.('ForgotPassword1')}>
          <Text style={styles.text2}>Try again</Text>
        </TouchableOpacity>
      </View>

      {/* Button */}
      <View style={styles.bottomSection}>
        <AppButton
          style={styles.continueButton}
          onPress={() => onNavigate?.('SignIn')}
          title="Back to Sign In"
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
    marginBottom: 12,
  },
  subtitleNote: {
    fontSize: 13,
    color: '#A0A0A0',
    width: '90%',
  },
  resendContainer: {
    flexDirection: 'row',
    alignSelf: 'center',
    alignItems: 'center',
    marginTop: '5%',
  },
  text1: {
    fontSize: 15,
    color: colors.bodyText,
  },
  text2: {
    fontWeight: 'bold',
    color: colors.bodyText,
    fontSize: 15,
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

export default ForgotPassword2Screen;