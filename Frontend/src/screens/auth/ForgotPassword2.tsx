import AppButton from '../../components/common/AppButton';
import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import {typography} from '../../themes';
import {colors} from '../../styles/colors';

type ForgotPassword2ScreenProps = {
  onNavigate?: (screen: string) => void;
};




const ForgotPassword2Screen = ({onNavigate}: ForgotPassword2ScreenProps) => {
  const [code, setCode] = useState('');
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [error, setError] = useState('');


  const validate = () => {
  let message = '';

  if (!code.trim()) {
    message = 'Code is required!';
  } else if (code !== '123456') {
    message = 'Incorrect code!';
  }

    setError(message);
    return message === '';
  };

  const handleContinue = () => {
  const isValid = validate();

  if (isValid) {
    onNavigate?.('NewPassword');
  }
};

  return (
    <SafeAreaView style={styles.container}>
      {/* Top bar */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => onNavigate?.('SignUp')}>
          <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>

        <Text style={[styles.headerTitle,typography.h3]}>Forgot Your Password?</Text>
      </View>

      {/* Text section */}
      <View style={styles.textSection}>
        <Text style={styles.title}>Enter verification code</Text>
        <Text style={styles.subtitle}>
            A verification code has been sent to your email. Please enter it below.         
        </Text>
      </View>

      {/*Code*/}
      <TextInput
        style={[
          styles.input,
          focusedField === 'code' && styles.inputFocused,
          !!error && styles.inputError,
        ]}
        placeholder="Verification Code"
        placeholderTextColor="#A0A0A0"
        value={code}
        onChangeText={(value) => {
            setCode(value);
        }}
        autoCapitalize="none"
        underlineColorAndroid="transparent"
        onFocus={() => setFocusedField('code')}
        onBlur={() => setFocusedField(null)}
      />

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

    <View style={styles.text}>
      <Text style={styles.text1}>
        Didn't receive the mail? 
      </Text>
      <Text style={styles.text2}>Resend Code</Text>
    </View>
      




      {/* Button */}
      <View style={styles.bottomSection}>
        <AppButton
          style={styles.continueButton}
          onPress={handleContinue}
          title="Continue"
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
    marginBottom: '10%'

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
  },

  input: {
    width: '80%',
    height: 56,
    backgroundColor: '#FAFAFA',
    borderWidth: 1,
    borderColor: '#D9D9D9',
    borderRadius: 16,
    paddingHorizontal: 18,
    marginBottom: '2%',
    fontSize: 15,
    color: '#222',
    alignSelf:'center',
    outlineStyle: 'none'  //if nott he outline border would be black when focused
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
  marginTop: 6,
  marginLeft: '10%',
  marginBottom:'8%'
},


text:{
    
    alignSelf: 'center',
    alignItems:'center',
    marginTop: '5%'
},
text1:{
    fontSize:15,
    color:colors.bodyText,
    alignSlef:'center',
},

text2:{
    fontWeight:'bold',
    color:colors.bodyText,
    fontSize:15,
    alignSlef:'center',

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
    marginBottom: 24
  },

  
});

export default ForgotPassword2Screen;