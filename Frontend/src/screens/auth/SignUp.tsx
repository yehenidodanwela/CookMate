
import React, { useState } from 'react';
import {View, Image, Text,TextInput,TouchableOpacity,StyleSheet,Modal,ScrollView,} from 'react-native';
import {typography} from '../../themes';
import Checkbox from 'expo-checkbox';
import AlertModal from '../../components/common/AlertModal';

import AppButton from '../../components/common/AppButton';
import api from '../../services/api';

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

  

  /*const handleSubmit = async () => {
    validateField('firstName', formData.firstName);
    validateField('lastName', formData.lastName);
    validateField('email', formData.email);
    validateField('password', formData.password);
    validateField('confirmPswd', formData.confirmPswd);

    const { firstName, lastName, email, password, confirmPswd } = formData;

    if (
      firstName && lastName && emailRegex.test(email) && 
      password.length >= 6 && password === confirmPswd && isChecked
    ) {
      try {
        alert('Calling: ' + 'http://YOUR_IP:5001/api/auth/signup');
        
        const response = await api.post('/api/auth/signup', {
          firstName,
          lastName,
          email,
          password,
        });

        alert('Response: ' + JSON.stringify(response.data));
        setShowAlert(true);

      } catch (error: any) {
        alert(
          'FULL ERROR:\n' +
          'Message: ' + error.message + '\n' +
          'Code: ' + error.code + '\n' +
          'Response: ' + JSON.stringify(error.response?.data)
        );
      }
    }
};*/
const handleSubmit = async () => {
    validateField('firstName', formData.firstName);
    validateField('lastName', formData.lastName);
    validateField('email', formData.email);
    validateField('password', formData.password);
    validateField('confirmPswd', formData.confirmPswd);

    const { firstName, lastName, email, password, confirmPswd } = formData;

    if (
      firstName && lastName && emailRegex.test(email) && 
      password.length >= 6 && password === confirmPswd && isChecked
    ) {
      try {
        await api.post('/api/auth/signup', {
          firstName,
          lastName,
          email,
          password,
        });
        setShowAlert(true);

      } catch (error: any) {
        // Get message from backend or show default
        const status = error.response?.status;
        const backendMessage = error.response?.data?.message;

        if (backendMessage) {
          // Show backend message — already user friendly
          alert(backendMessage);
        } else if (status === 0 || !error.response) {
          // Network error
          alert('No internet connection. Please check your connection and try again.');
        } else if (status === 500) {
          alert('Something went wrong. Please try again later.');
        } else {
          alert('Unable to create account. Please try again.');
        }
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

      if (field === 'confirmPswd' && value !== formData.password ) {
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



          <Text style={[typography.h1, styles.headerTitle]}>Sign Up</Text>

          <View style={styles.headerSide} />
      </View>

      <TextInput

        //spreading those properties in getInputProps into the TextInput
        {...getInputProps('firstName', 'First Name')}
        value={formData.firstName}
        onBlur={() => 
          validateField('firstName', formData.firstName)}
        onChangeText={(v) =>{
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
        onChangeText={(v) =>{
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
        onChangeText={(v) =>{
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
        onChangeText={(v) =>{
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
        onChangeText={(v) =>{
          setFormData(prev => ({ ...prev, confirmPswd: v }));
          validateField('confirmPswd', v);
        }}
      />
      {!!errors.confirmPswd && (
        <Text style={styles.errorText}>{errors.confirmPswd}</Text>
      )}


     <View style={styles.termsRow}>
      <Checkbox
        style={styles.checkbox}
        value={isChecked}
        onValueChange={setChecked}
        color={isChecked ? '#FD7E0F' : undefined}
      />


      {/* T&C */}
      <Text style={styles.baseText}>
        I agree to the{' '}
        <Text 
          style={styles.linkText} 
          onPress={() => onNavigate('T&C')}>
          Terms & Conditions
        </Text>
      </Text>
    </View>
    

    <AppButton
      style={styles.button}
      title="Create Account"
      onPress={handleSubmit}
    />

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
          onNavigate('Home');
        }}
        confirmButtonText="Continue"
    />

    <View style={{ alignItems: 'center', marginTop:'10%', }}>
        <Text style={styles.baseText}>
          Already have an account?
          <Text 
          style={styles.signIn} 
          onPress={() => onNavigate('SignIn')}
          >  Sign In </Text>
      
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
    flexGrow: 1 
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
    marginTop:'5%'
  },

  signIn:{
    color:'#6D6D6D' ,
    fontWeight:'bold'
    

  },

  signUp:{
    alignSelf:'center',
    position: 'absolute',
  },

  linkText: {
    fontWeight: 'bold',
    textDecorationLine: 'underline', 
    color: '#6D6D6D',
  },

  button: {
    alignSelf: 'center',
    marginTop: '20%' ,
  },

  createButtonText: { 
    color: 'white', 
    fontSize: 18, 
    fontWeight: '600' 
  },

  
});

export default SignUpScreen;