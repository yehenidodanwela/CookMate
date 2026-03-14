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
        <TouchableOpacity style={styles.backButton} onPress={() => onNavigate?.('ForgotPassword1')}>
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
      <TouchableOpacity activeOpacity={0.6}>
        <Text style={styles.text2}>Resend Code</Text>
      </TouchableOpacity>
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
    width: '60%',
    alignSelf: 'center',
    marginBottom: 24,
  },

  
});

export default ForgotPassword2Screen;