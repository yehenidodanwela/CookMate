import React, { useEffect } from 'react';
import { View, StyleSheet, ImageBackground, Alert } from 'react-native';
import { Text } from 'react-native-paper';
import { colors } from '../../styles/colors';
import AppButton from '../../components/common/AppButton';
import * as WebBrowser from 'expo-web-browser';
import { useAuthRequest, ResponseType } from 'expo-auth-session';
import { GoogleAuthProvider, signInWithCredential } from 'firebase/auth';
import { auth } from '../../services/firebase';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../../services/api';

WebBrowser.maybeCompleteAuthSession();

const GOOGLE_CLIENT_ID = '794484469305-fb41ku799c598u3gr2ofod6pgd8r2mgf.apps.googleusercontent.com';
const GOOGLE_CLIENT_SECRET = '****5xyX'; // ← paste your client secret here
const redirectUri = 'https://auth.expo.io/@sithuki/CookMate';

const discovery = {
  authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
  tokenEndpoint: 'https://oauth2.googleapis.com/token',
  revocationEndpoint: 'https://oauth2.googleapis.com/revoke',
};

interface LoginProps {
  onNavigate: (screen: string) => void;
}

const CreateAnAccount: React.FC<LoginProps> = ({ onNavigate }) => {

  const [request, response, promptAsync] = useAuthRequest(
    {
      responseType: ResponseType.Code,
      clientId: GOOGLE_CLIENT_ID,
      scopes: ['openid', 'profile', 'email'],
      redirectUri,
      usePKCE: false,
    },
    discovery
  );

  console.log('Redirect URI:', redirectUri);
  console.log('Auth request:', JSON.stringify(request?.url));

  useEffect(() => {
    console.log('Google response:', JSON.stringify(response));
    if (response?.type === 'success') {
      const { code } = response.params;
      console.log('Got code:', code);
      void handleGoogleCode(code);
    } else if (response?.type === 'error') {
      console.log('Error details:', JSON.stringify(response));
      Alert.alert('Sign in failed', `Error: ${JSON.stringify(response?.error)}`);
    }
  }, [response]);

  const handleGoogleCode = async (code: string) => {
    try {
      console.log('Exchanging code for token...');
      console.log('Code:', code);
      console.log('Redirect URI:', redirectUri);
      console.log('Client ID:', GOOGLE_CLIENT_ID);

      const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `code=${code}&client_id=${GOOGLE_CLIENT_ID}&client_secret=${GOOGLE_CLIENT_SECRET}&redirect_uri=${encodeURIComponent(redirectUri)}&grant_type=authorization_code`,
      });

      console.log('Token response status:', tokenResponse.status);
      const tokenData = await tokenResponse.json();
      console.log('Token data:', JSON.stringify(tokenData));

      if (tokenData.error) {
        console.log('Token error:', tokenData.error, tokenData.error_description);
        Alert.alert('Sign in failed', `Token error: ${tokenData.error_description}`);
        return;
      }

      if (tokenData.id_token) {
        console.log('Got id_token, signing in to Firebase...');
        await handleGoogleSignIn(tokenData.id_token);
      } else if (tokenData.access_token) {
        console.log('Got access_token, signing in to Firebase...');
        const credential = GoogleAuthProvider.credential(null, tokenData.access_token);
        const userCredential = await signInWithCredential(auth, credential);
        const firebaseToken = await userCredential.user.getIdToken();
        await AsyncStorage.setItem('idToken', firebaseToken);
        await AsyncStorage.setItem('uid', userCredential.user.uid);
        onNavigate('Home');
      } else {
        console.log('No token received:', JSON.stringify(tokenData));
        Alert.alert('Sign in failed', 'No token received. Please try again.');
      }
    } catch (error: any) {
      console.log('Token exchange error:', error);
      Alert.alert('Sign in failed', `Error: ${error.message}`);
    }
  };

  const handleGoogleSignIn = async (idToken: string) => {
    try {
      console.log('Signing in to Firebase with idToken...');
      const credential = GoogleAuthProvider.credential(idToken);
      const userCredential = await signInWithCredential(auth, credential);
      const firebaseToken = await userCredential.user.getIdToken();

      await AsyncStorage.setItem('idToken', firebaseToken);
      await AsyncStorage.setItem('uid', userCredential.user.uid);

      const displayName = userCredential.user.displayName ?? '';
      const nameParts = displayName.split(' ');
      const firstName = nameParts[0] ?? 'User';
      const lastName = nameParts.slice(1).join(' ') ?? '';
      const email = userCredential.user.email ?? '';

      console.log('Firebase sign in success:', email);

      try {
        await api.post('/api/auth/signup', {
          firstName,
          lastName,
          email,
          password: `google_${userCredential.user.uid}`,
        });
      } catch {
        // User already exists — fine
      }

      onNavigate('Home');
    } catch (error: any) {
      console.log('Firebase sign in error:', error);
      Alert.alert('Sign in failed', `Firebase error: ${error.message}`);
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
        onPress={() => promptAsync()}
        disabled={!request}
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