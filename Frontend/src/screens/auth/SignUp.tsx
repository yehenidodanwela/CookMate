
import AppButton from '../../components/common/AppButton';
import React, { useState } from 'react';
import { View, Image, Text, TextInput, TouchableOpacity, StyleSheet, Modal, ScrollView, } from 'react-native';
import { typography } from '../../themes';
import Checkbox from 'expo-checkbox';
import AlertModal from '../../components/common/AlertModal';
import api from '../../services/api';
import { signUpUser, getToken } from '../../services/authService';
import { saveToken } from '../../services/tokenStorage';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../../services/firebase';
import AsyncStorage from '@react-native-async-storage/async-storage';

//Defines tsx, what fields sign up form should have
interface SignUpData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPswd: string;
  agreeTerms: boolean;
}

//Defines the structure of error objects
//It uses the same field names as SignUpData, but each field can store an error message

type FormErrors = Partial<Record<keyof SignUpData, string>>;


// Pattern used to check whether the entered email is in a valid format
const emailRegex = /\S+@\S+\.\S+/;


// This screen receives an onNavigate function as a prop
type SignUpScreenProps = {
  onNavigate: (screen: string, data?: any) => void;
};


//Main component for the signup screen

const SignUpScreen: React.FC<SignUpScreenProps> = ({ onNavigate }) => {


  //Stores values entered as inputs
  const [formData, setFormData] = useState<SignUpData>({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPswd: '',
    agreeTerms: false,
  });

  //Stores error messages for each field
  const [errors, setErrors] = useState<FormErrors>({});

  //Used to highlight the selected input
  const [focusedField, setFocusedField] = useState<string | null>(null);

  //Whether the checkbox is checked
  const [isChecked, setChecked] = useState(false);

  //To show the successful account creatin message
  const [showAlert, setShowAlert] = useState(false);

  // Modal for Terms & Conditions
  const [showTermsModal, setShowTermsModal] = useState(false);


  //Helper function: returns common props for each text input, avoid repeating code
  const getInputProps = (field: keyof SignUpData, placeholder: string) => ({
    style: [
      styles.input,
      focusedField === field ? styles.inputFocused : null,
      !!errors[field] ? styles.inputError : null,
    ],
    underlineColorAndroid: 'transparent' as const, // removes Android default underline
    placeholder,
    placeholderTextColor: '#A0A0A0',
    onFocus: () => setFocusedField(field), //saves currently selcted field for the moment


  });

  //Runs validation for allfields when create ac button ispressed
  const handleSubmit = async () => {
    validateField('firstName', formData.firstName);
    validateField('lastName', formData.lastName);
    validateField('email', formData.email);
    validateField('password', formData.password);
    validateField('confirmPswd', formData.confirmPswd);

    setErrors(prev => ({
    ...prev,
    agreeTerms: !isChecked ? '*Please agree to the Terms & Conditions' : undefined,
  }))

   const { firstName, lastName, email, password, confirmPswd } = formData;

    if (
      firstName && lastName && emailRegex.test(email) && 
      password.length >= 6 && password === confirmPswd && isChecked
    ) {
      try {
        // Send to your backend
        await api.post('/api/auth/signup', {
          firstName,
          lastName,
          email,
          password,
        });

        // Sign in immediately using Firebase Auth to establish the session
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const idToken = await userCredential.user.getIdToken();

        // Save token for future API calls
        await saveToken(idToken);
        await AsyncStorage.setItem('uid', userCredential.user.uid);

        // Show success modal (same as before)
        setShowAlert(true);

      } catch (error: any) {
        const message = error.response?.data?.message || 'Sign up failed';
        
        // Show error in alert
        alert(message);
      }
    }
  };

  //validating one field at a  time
  const validateField = (field: keyof SignUpData, value: string) => {
    let message = '';

    //first name cannot be empty
    if (field === 'firstName' && !value.trim()) {
      message = 'Required';
    }

    //last name cannot be empty
    if (field === 'lastName' && !value.trim()) {
      message = 'Required';
    }

    //must match the email pattern
    if (field === 'email' && !emailRegex.test(value)) {
      message = 'Valid email required';
    }


    // Password must contain at least 6 characters
    if (field === 'password' && value.length < 6) {
      message = 'Password must be at least 6 characters';
    }

    if (field === 'confirmPswd' && value !== formData.password) {
      message = 'Passwords do not match!';
    }

    // Updates the errors object for the current field
    setErrors(prev => ({
      ...prev,
      [field]: message || undefined,
    }));
  };

    

  return (
    <ScrollView style={styles.container}>



      <View style={styles.headerRow}>
        <TouchableOpacity
          style={styles.headerSide}
          onPress={() => onNavigate('CreateAnAccount')}
        >

          {/* Back arrow + SignUp */}
          <Text style={styles.backArrow}>{'‹'}</Text>
        </TouchableOpacity>



        <Text style={[typography.h2, styles.headerTitle]}>Sign Up</Text>

        <View style={styles.headerSide} />
      </View>

      <TextInput

        //spreading those properties in getInputProps into the TextInput
        {...getInputProps('firstName', 'First Name')}
        value={formData.firstName}
        onBlur={() =>
          validateField('firstName', formData.firstName)}
        onChangeText={(v) => {
          //updates first name in Form Data
          setFormData(prev => ({ ...prev, firstName: v }));

          //vaidating while typing
          validateField('firstName', v);
        }}
      />

      {/* Displays first name error if it exists */}
      {!!errors.firstName && (
        <Text style={styles.errorText}>{errors.firstName}</Text>
      )}

      <TextInput
        {...getInputProps('lastName', 'Last Name')}
        value={formData.lastName}
        onBlur={() => validateField('lastName', formData.lastName)}
        onChangeText={(v) => {
          setFormData(prev => ({ ...prev, lastName: v }));
          validateField('lastName', v);
        }}
      />
      {!!errors.lastName && (
        <Text style={styles.errorText}>{errors.lastName}</Text>
      )}

      <TextInput
        {...getInputProps('email', 'Email')}
        value={formData.email}
        keyboardType="email-address"
        onBlur={() => validateField('email', formData.email)}
        onChangeText={(v) => {
          setFormData(prev => ({ ...prev, email: v }));
          validateField('email', v);
        }}
      />
      {!!errors.email && (
        <Text style={styles.errorText}>{errors.email}</Text>
      )}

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
      {!!errors.password && (
        <Text style={styles.errorText}>{errors.password}</Text>
      )}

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
      {!!errors.confirmPswd && (
        <Text style={styles.errorText}>{errors.confirmPswd}</Text>
      )}



      <View style={[styles.termsRow, { flexDirection: 'row', alignItems: 'center' }]}> 
        <Checkbox
          style={styles.checkbox}
          value={isChecked}
          onValueChange={setChecked}
          color={isChecked ? '#FD7E0F' : undefined}
        />
        <Text style={styles.baseText}> I agree to the </Text>
        <TouchableOpacity activeOpacity={0.6} onPress={() => setShowTermsModal(true)}>
          <Text style={[styles.linkText, styles.linkAlign]}>Terms & Conditions</Text>
        </TouchableOpacity>
      </View>
      {/* Show error below checkbox if not agreed */}
      {!!errors.agreeTerms && (
        <Text style={[styles.errorText, { marginTop: -6 }]}>{errors.agreeTerms || 'Please agree to the Terms & Conditions to continue.'}</Text>
      )}


      <AppButton
        style={styles.button}
        title="Create Account"
        onPress={handleSubmit}
      />

      {/* Terms & Conditions Modal */}
      <Modal
        visible={showTermsModal}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setShowTermsModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainerLarge}>
            <ScrollView style={styles.modalScrollMedium} contentContainerStyle={{ padding: 20 }}>
              <Text style={styles.modalTitle}>Terms & Conditions</Text>
              <Text style={styles.modalUpdated}>Last Updated: [Date]</Text>
              <Text style={styles.modalBody}>Welcome to CookMate. By using our mobile application, you agree to the following Terms & Conditions. Please read them carefully.</Text>
              <Text style={styles.modalSection}>1. Acceptance of Terms</Text>
              <Text style={styles.modalBody}>By downloading, accessing, or using CookMate, you agree to comply with these Terms & Conditions. If you do not agree, please stop using the app.</Text>
              <Text style={styles.modalSection}>2. Use of the App</Text>
              <Text style={styles.modalBullet}>• CookMate provides AI-powered cooking assistance, personalized recipes, and optional IoT integration.</Text>
              <Text style={styles.modalBullet}>• You agree to use the app only for lawful purposes and in accordance with these terms.</Text>
              <Text style={styles.modalBullet}>• You must not misuse the app, interfere with its functionality, or attempt unauthorized access.</Text>
              <Text style={styles.modalSection}>3. Account & Security</Text>
              <Text style={styles.modalBullet}>• You are responsible for maintaining the confidentiality of your account login details.</Text>
              <Text style={styles.modalBullet}>• You are responsible for all activities that occur under your account.</Text>
              <Text style={styles.modalBullet}>• You must notify us immediately if you suspect unauthorized account activity.</Text>
              <Text style={styles.modalSection}>4. Privacy</Text>
              <Text style={styles.modalBody}>CookMate may collect and process data such as profile details, saved preferences, and usage data to improve your cooking experience.</Text>
              <Text style={styles.modalSection}>5. Changes to Terms</Text>
              <Text style={styles.modalBody}>We may update these Terms & Conditions from time to time. Continued use of the app after updates means you accept the revised terms.</Text>
              <View style={{ height: 64 }} />
            </ScrollView>
            <View style={styles.modalButtonWrapper}>
              <AppButton
                style={styles.modalButton}
                title="Continue"
                onPress={() => setShowTermsModal(false)}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Alert Modal */}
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
          onNavigate ('SensorAD');
        }}
        confirmButtonText="Continue"
      />

      <View style={{ alignItems: 'center', marginTop: '10%', flexDirection: 'row', justifyContent: 'center' }}>
        <Text style={styles.baseText}>Already have an account?</Text>
        <TouchableOpacity activeOpacity={0.6} onPress={() => onNavigate('SignIn')}>
          <Text style={[styles.signIn, styles.linkAlign]}> Sign In</Text>
        </TouchableOpacity>
      </View>


    </ScrollView>
  );
};


const styles = StyleSheet.create({
  // ...existing styles...
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainerLarge: {
    width: '90%',
    maxHeight: '78%',
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingBottom: 0,
    overflow: 'hidden',
    elevation: 5,
  },
  modalScrollMedium: {
    maxHeight: '74%',
  },
  modalButtonWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#2A2A2A',
    textAlign: 'center',
    marginBottom: 8,
  },
  modalUpdated: {
    fontSize: 14,
    color: '#A0A0A0',
    textAlign: 'center',
    marginBottom: 16,
  },
  modalBody: {
    fontSize: 16,
    color: '#6D6D6D',
    marginBottom: 12,
  },
  modalSection: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2A2A2A',
    marginTop: 12,
    marginBottom: 4,
  },
  modalBullet: {
    fontSize: 16,
    color: '#6D6D6D',
    marginLeft: 8,
    marginBottom: 4,
  },
  modalButton: {
    width: '60%',
    backgroundColor: '#FD7E0F',
    alignSelf: 'center',
  },
  container: {
    flex: 1,
    backgroundColor: '#F9F7F2',
  },

  content: {
    padding: 24,
    justifyContent: 'center',
    flexGrow: 1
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
    borderColor: '#e74c3c',
  },



  errorText: {
    color: '#e74c3c',
    fontSize: 14,
    marginTop: '-5%',
    marginBottom: '2%',
    marginLeft: '10%'

  },

  checkbox: {
    marginRight: 8,
    width: 16,
    height: 16,
    marginLeft: '15%'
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
    marginTop: '5%'
  },

  signIn: {
    color: '#6D6D6D',
    fontWeight: 'bold'


  },

  signUp: {
    alignSelf: 'center',
    position: 'absolute',
  },

  linkText: {
    fontWeight: 'bold',
    textDecorationLine: 'underline',
    color: '#6D6D6D',
  },

  button: {
    alignSelf: 'center',
    marginTop: '20%',
    width: '60%',
  },

  createButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600'
  },

  linkAlign: {
    marginTop: 1,
  },


});

export default SignUpScreen;