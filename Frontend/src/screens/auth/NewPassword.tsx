import AppButton from '../../components/common/AppButton';
import React, {useState} from 'react';
import {View,Text,TextInput,TouchableOpacity,StyleSheet,Image,SafeAreaView,} from 'react-native';
import {typography} from '../../themes';
import AlertModal from '../../components/common/AlertModal';


type NewPasswordScreenProps = {
  onNavigate?: (screen: string) => void;
};

const NewPasswordScreen = ({onNavigate}: NewPasswordScreenProps) => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [confirmPasswordError, setConfirmPasswordError] = useState('');
  const [showAlert, setShowAlert] = useState(false);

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
  //Check of the passwords are valid then navigate tot he next screen

  const handleSavePassword = () => {
    const isValid = validatePasswords(newPassword, confirmPassword);

    if (isValid) {
      setShowAlert(true);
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

        <Text style={[styles.headerTitle,typography.h3]}>Create a new password</Text>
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
          confirmPasswordError === 'Passwords do not match!' && styles.inputError,        ]}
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

      {/* Button */}
      <View style={styles.bottomSection}>
        <AppButton
          style={styles.continueButton}
          onPress={handleSavePassword}
          title="Save Password"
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
          onNavigate?. ('SignIn');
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
    paddingHorizontal: 24,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: '10%',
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
    width: '80%',
    alignSelf: 'center',
    marginBottom: '10%',
  },

  title: {
    fontSize: 18,
    fontWeight: '500',
    color: '#222',
    marginBottom: 10,
  },

  subtitle: {
    fontSize: 15,
    color: '#7A7A7A',
    lineHeight: 20,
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
    outlineStyle: 'none',
    marginBottom: 14,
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
    width: '80%',
    alignSelf: 'center',
    marginTop: -5,
    marginBottom: 8,
    marginLeft: '2%'
  },

  bottomSection: {
    flex: 1,
    justifyContent: 'flex-end',
    alignSelf: 'center',
    paddingBottom: 55,
  },

  continueButton: {
    width: '100%',
    alignSelf: 'center',
    marginBottom: 24,
  },
});

export default NewPasswordScreen;