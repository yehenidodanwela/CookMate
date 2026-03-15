import React, { useState } from 'react';
import { View, Image, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { typography } from '../../themes';
import Checkbox from 'expo-checkbox';
import AlertModal from '../../components/common/AlertModal';
import AppButton from '../../components/common/AppButton';
import api from '../../services/api';

interface SignUpData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPswd: string;
  agreeTerms: boolean;
}

type FormErrors = Partial<Record<keyof SignUpData, string>>;

// Valid email format check
const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

// Common fake/disposable email domains to block
const blockedDomains = [
  'mailinator.com', 'tempmail.com', 'throwaway.email',
  'guerrillamail.com', 'sharklasers.com', 'yopmail.com',
  'trashmail.com', 'maildrop.cc', 'dispostable.com',
  'fakeinbox.com', 'spamgourmet.com', 'tempr.email',
];

const isValidEmailDomain = (email: string): boolean => {
  const domain = email.split('@')[1]?.toLowerCase();
  if (!domain) return false;
  if (blockedDomains.includes(domain)) return false;
  // Must have a dot in domain (e.g. gmail.com not just gmail)
  if (!domain.includes('.')) return false;
  return true;
};

type SignUpScreenProps = {
  onNavigate: (screen: string, data?: any) => void;
};

const SignUpScreen: React.FC<SignUpScreenProps> = ({ onNavigate }) => {
  const [formData, setFormData] = useState<SignUpData>({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPswd: '',
    agreeTerms: false,
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [isChecked, setChecked] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [loading, setLoading] = useState(false);

  const getInputProps = (field: keyof SignUpData, placeholder: string) => ({
    style: [
      styles.input,
      focusedField === field ? styles.inputFocused : null,
      !!errors[field] ? styles.inputError : null,
    ],
    underlineColorAndroid: 'transparent' as const,
    placeholder,
    placeholderTextColor: '#A0A0A0',
    onFocus: () => setFocusedField(field),
  });

  const validateField = (field: keyof SignUpData, value: string) => {
    let message = '';

    if (field === 'firstName' && !value.trim()) {
      message = 'Required';
    }

    if (field === 'lastName' && !value.trim()) {
      message = 'Required';
    }

    if (field === 'email') {
      if (!emailRegex.test(value)) {
        message = 'Please enter a valid email address';
      } else if (!isValidEmailDomain(value)) {
        message = 'Please use a real email address';
      }
    }

    if (field === 'password' && value.length < 6) {
      message = 'Password must be at least 6 characters';
    }

    if (field === 'confirmPswd' && value !== formData.password) {
      message = 'Passwords do not match!';
    }

    setErrors(prev => ({
      ...prev,
      [field]: message || undefined,
    }));

    return message === '';
  };

  const handleSubmit = async () => {
    const firstNameValid = validateField('firstName', formData.firstName);
    const lastNameValid = validateField('lastName', formData.lastName);
    const emailValid = validateField('email', formData.email);
    const passwordValid = validateField('password', formData.password);
    const confirmValid = validateField('confirmPswd', formData.confirmPswd);

    if (!isChecked) {
      alert('Please agree to the Terms & Conditions.');
      return;
    }

    if (!firstNameValid || !lastNameValid || !emailValid || !passwordValid || !confirmValid) {
      return;
    }

    const { firstName, lastName, email, password } = formData;

    setLoading(true);
    try {
      await api.post('/api/auth/signup', {
        firstName,
        lastName,
        email,
        password,
      });
      setShowAlert(true);
    } catch (error: any) {
      const status = error.response?.status;
      const backendMessage = error.response?.data?.message;

      if (backendMessage) {
        alert(backendMessage);
      } else if (status === 0 || !error.response) {
        alert('No internet connection. Please check your connection and try again.');
      } else if (status === 500) {
        alert('Something went wrong. Please try again later.');
      } else {
        alert('Unable to create account. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.headerRow}>
        <TouchableOpacity
          style={styles.headerSide}
          onPress={() => onNavigate('CreateAnAccount')}
        >
          <Text style={styles.backArrow}>{'‹'}</Text>
        </TouchableOpacity>
        <Text style={[typography.h1, styles.headerTitle]}>Sign Up</Text>
        <View style={styles.headerSide} />
      </View>

      <TextInput
        {...getInputProps('firstName', 'First Name')}
        value={formData.firstName}
        onBlur={() => validateField('firstName', formData.firstName)}
        onChangeText={(v) => {
          setFormData(prev => ({ ...prev, firstName: v }));
          validateField('firstName', v);
        }}
      />
      {!!errors.firstName && <Text style={styles.errorText}>{errors.firstName}</Text>}

      <TextInput
        {...getInputProps('lastName', 'Last Name')}
        value={formData.lastName}
        onBlur={() => validateField('lastName', formData.lastName)}
        onChangeText={(v) => {
          setFormData(prev => ({ ...prev, lastName: v }));
          validateField('lastName', v);
        }}
      />
      {!!errors.lastName && <Text style={styles.errorText}>{errors.lastName}</Text>}

      <TextInput
        {...getInputProps('email', 'Email')}
        value={formData.email}
        keyboardType="email-address"
        autoCapitalize="none"
        onBlur={() => validateField('email', formData.email)}
        onChangeText={(v) => {
          setFormData(prev => ({ ...prev, email: v }));
          validateField('email', v);
        }}
      />
      {!!errors.email && <Text style={styles.errorText}>{errors.email}</Text>}

      <TextInput
        {...getInputProps('password', 'Password')}
        value={formData.password}
        onBlur={() => validateField('password', formData.password)}
        secureTextEntry
        onChangeText={(v) => {
          setFormData(prev => ({ ...prev, password: v }));
          validateField('password', v);
        }}
      />
      {!!errors.password && <Text style={styles.errorText}>{errors.password}</Text>}

      <TextInput
        {...getInputProps('confirmPswd', 'Confirm Password')}
        value={formData.confirmPswd}
        onBlur={() => validateField('confirmPswd', formData.confirmPswd)}
        secureTextEntry
        onChangeText={(v) => {
          setFormData(prev => ({ ...prev, confirmPswd: v }));
          validateField('confirmPswd', v);
        }}
      />
      {!!errors.confirmPswd && <Text style={styles.errorText}>{errors.confirmPswd}</Text>}

      <View style={styles.termsRow}>
        <Checkbox
          style={styles.checkbox}
          value={isChecked}
          onValueChange={setChecked}
          color={isChecked ? '#FD7E0F' : undefined}
        />
        <Text style={styles.baseText}>
          I agree to the{' '}
          <Text style={styles.linkText} onPress={() => onNavigate('T&C')}>
            Terms & Conditions
          </Text>
        </Text>
      </View>

      <AppButton
        style={styles.button}
        title={loading ? 'Creating Account...' : 'Create Account'}
        onPress={handleSubmit}
        disabled={loading}
      />

      <AlertModal
        visible={showAlert}
        title="Congratulations!"
        message="Your account has been successfully created."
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
          onNavigate('SignIn');
        }}
        confirmButtonText="Continue"
      />

      <View style={{ alignItems: 'center', marginTop: '10%' }}>
        <Text style={styles.baseText}>
          Already have an account?
          <Text style={styles.signIn} onPress={() => onNavigate('SignIn')}>
            {' '}Sign In{' '}
          </Text>
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9F7F2',
  },
  content: {
    padding: 24,
    justifyContent: 'center',
    flexGrow: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 20,
    marginTop: '8%',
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
  checkbox: {
    marginRight: 8,
    width: 16,
    height: 16,
    marginLeft: '15%',
  },
  baseText: {
    fontSize: 14,
    color: '#6D6D6D',
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '80%',
    alignSelf: 'center',
    marginBottom: 16,
    marginTop: '5%',
  },
  signIn: {
    color: '#6D6D6D',
    fontWeight: 'bold',
  },
  linkText: {
    fontWeight: 'bold',
    textDecorationLine: 'underline',
    color: '#6D6D6D',
  },
  button: {
    alignSelf: 'center',
    marginTop: '20%',
  },
  createButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
});

export default SignUpScreen;