import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  Switch,
} from 'react-native';



interface SignUpData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPswd: string;
  agreeTerms: boolean;
}

type FormErrors = Partial<Record<keyof SignUpData, string>>;

const emailRegex = /\S+@\S+\.\S+/;

type SignUpScreenProps = {
  onNavigate: (screen: string, data?: any) => void;
};

//for the navigation function
const SignUpScreen: React.FC <SignUpScreenProps>= ({onNavigate}) => {
  
    //   to store(only during the screen is there) & update the form data
    const [formData, setFormData] = useState<SignUpData>({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPswd: '',
    agreeTerms: false,
  });

  //stores validation messages
  const [errors, setErrors] = useState<FormErrors>({});

  

  const handleSubmit = () => {
    if (!formData.firstName.trim()) {
        Alert.alert("Error", "First name required");
        return;
    }

    if (!formData.email.includes("@")) {
        Alert.alert("Error", "Valid email required");
        return;
    }

    if (formData.password.length < 6) {
        Alert.alert("Error", "Password too short");
        return;
    }

    if (formData.password !== formData.confirmPswd) {
        Alert.alert("Error", "Passwords do not match");
        return;
    }

    if (!formData.agreeTerms) {
        Alert.alert("Error", "Please agree to terms");
        return;
    }

    Alert.alert("Success", "Account created!");
};

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Sign Up</Text>

      <TextInput
        style={[styles.input, !!errors.firstName && styles.inputError]}
        placeholder="First Name"
        value={formData.firstName}
        onChangeText={(v) => 
            setFormData(prev => ({...prev, firstName: v}))}
       
      />
      {!!errors.firstName && <Text style={styles.errorText}>{errors.firstName}</Text>}

      <TextInput
        style={[styles.input, !!errors.lastName && styles.inputError]}
        placeholder="Last Name"
        value={formData.lastName}
        onChangeText={(v) => 
            setFormData(prev => ({...prev, lastName: v}))}
        
      />
      {!!errors.lastName && <Text style={styles.errorText}>{errors.lastName}</Text>}

      <TextInput
        style={[styles.input, !!errors.email && styles.inputError]}
        placeholder="Email"
        value={formData.email}
        onChangeText={(v) => 
            setFormData(prev => ({...prev, email: v}))}
        keyboardType="email-address"
        
      />
      {!!errors.email && <Text style={styles.errorText}>{errors.email}</Text>}

      <TextInput
        style={[styles.input, !!errors.password && styles.inputError]}
        placeholder="Password"
        value={formData.password}
        onChangeText={(v) => 
            setFormData(prev => ({...prev, password: v}))}
        secureTextEntry
      />
      {!!errors.password && <Text style={styles.errorText}>{errors.password}</Text>}

      <TextInput
        style={[styles.input, !!errors.confirmPswd && styles.inputError]}
        placeholder="Confirm Password"
        value={formData.confirmPswd}
        onChangeText={(v) => 
            setFormData(prev => ({...prev, confirmpswd: v}))}
        secureTextEntry
      />
      {!!errors.confirmPswd && <Text style={styles.errorText}>{errors.confirmPswd}</Text>}

      <View style={styles.termsContainer}>
        <Switch value={formData.agreeTerms} 
        onValueChange={(v) => 
            setFormData(prev => ({...prev, agreeTerms: v}))}
        />

        <Text style={styles.termsText}>I agree to the Terms & Conditions  </Text>
      </View>
      {!!errors.agreeTerms && <Text style={styles.errorText}>{errors.agreeTerms}</Text>}

      <TouchableOpacity style={styles.createButton} onPress={handleSubmit}>
        <Text style={styles.createButtonText}>Create Account</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.loginLink}>
        <Text style={styles.loginLinkText}>Already have an account? Sign in</Text>
      </TouchableOpacity>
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

  title: { 
    fontSize: 32, 
    fontWeight: 'bold',
    alignSelf: 'center',
    marginTop: '10%',
    marginBottom: '10%'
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
    width: '80%',
    alignSelf: 'center'
     
   },

  inputError: { borderColor: '#e74c3c' },
  errorText: { color: '#e74c3c', fontSize: 14, marginBottom: 16 },
  termsContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
  termsText: { fontSize: 16, color: '#555', flex: 1, marginLeft: 12 },
  createButton: {
    backgroundColor: '#9b59b6',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  createButtonText: { color: 'white', fontSize: 18, fontWeight: '600' },
  loginLink: { alignItems: 'center' },
  loginLinkText: { color: '#9b59b6', fontSize: 16, fontWeight: '500' },
});

export default SignUpScreen;