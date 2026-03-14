import React from 'react';
import { View, StyleSheet, ImageBackground, Alert } from 'react-native';
import { Text } from 'react-native-paper';
import { colors } from '../../styles/colors';
import AppButton from '../../components/common/AppButton';
import * as Google from 'expo-google-app-auth';
import { GoogleAuthProvider, signInWithCredential } from 'firebase/auth';
import { auth } from '../../services/firebase';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../../services/api';

interface LoginProps {
  onNavigate: (screen: string) => void;
}

const CreateAnAccount: React.FC<LoginProps> = ({ onNavigate }) => {

  const handleGoogleSignIn = async () => {
    try {
      const result = await Google.logInAsync({
        androidClientId: '794484469305-j8211ru22t7hlui6cubf8ln356nfbesi.apps.googleusercontent.com',
        scopes: ['profile', 'email'],
      });

      if (result.type === 'success') {
        const credential = GoogleAuthProvider.credential(
          result.idToken,
          result.accessToken
        );
        const userCredential = await signInWithCredential(auth, credential);
        const firebaseToken = await userCredential.user.getIdToken();

        await AsyncStorage.setItem('idToken', firebaseToken);
        await AsyncStorage.setItem('uid', userCredential.user.uid);

        const displayName = userCredential.user.displayName ?? '';
        const nameParts = displayName.split(' ');
        const firstName = nameParts[0] ?? 'User';
        const lastName = nameParts.slice(1).join(' ') ?? '';
        const email = userCredential.user.email ?? '';

        try {
          await api.post('/api/auth/signup', {
            firstName,
            lastName,
            email,
            password: `google_${userCredential.user.uid}`,
          });
        } catch {
          // User already exists
        }

        onNavigate('Home');
      }
    } catch (error) {
      Alert.alert('Sign in failed', 'Something went wrong. Please try again.');
    }
  };

  return (
    <View style={styles.container}>
      <ImageBackground
        source={require('../../assets/images/illustrations/background_and_character/CreateAccount.png')}
        style={styles.img}
      >
        <Text style={styles.text1}>Create an Account</Text>
      </ImageBackground>

      <AppButton
        style={styles.button2}
        textStyle={{ color: 'black' }}
        image={require('../../assets/images/icons/Google.png')}
        title="Continue with Google"
        onPress={handleGoogleSignIn}
      />

      <AppButton
        style={styles.button}
        image={require('../../assets/images/icons/Email.png')}
        title=" Continue with Email"
        onPress={() => onNavigate('SignUp')}
      />

      <Text style={styles.text2}>
        Already have an account?{' '}
        <Text style={styles.SignIn} onPress={() => onNavigate('SignIn')}>
          Sign In
        </Text>
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -30,
  },
  text1: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: 450,
    alignSelf: 'center',
    alignItems: 'center',
    marginRight: 50,
  },
  text2: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: 50,
    color: colors.bodyText,
  },
  SignIn: {
    color: colors.bodyText,
    fontWeight: '700',
  },
  button: {
    width: '80%',
    alignItems: 'center',
    paddingHorizontal: 5,
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 15,
  },
  button2: {
    width: '80%',
    alignItems: 'center',
    paddingHorizontal: 5,
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 15,
    backgroundColor: '#dbd7d7',
  },
  img: {
    width: '90%',
    height: 550,
    justifyContent: 'flex-start',
    alignItems: 'center',
    alignSelf: 'center',
    marginLeft: 60,
    marginTop: '10%',
  },
});

export default CreateAnAccount;