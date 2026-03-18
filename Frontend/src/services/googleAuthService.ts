import * as Google from 'expo-auth-session/providers/google';
import api from './api';

// You must set these in your config/googleConfig.ts or .env
export const ANDROID_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID;
export const IOS_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
export const EXPO_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_EXPO_CLIENT_ID;

export const useGoogleAuth = () => {
  const [request, response, promptAsync] = Google.useAuthRequest({
    androidClientId: ANDROID_CLIENT_ID,
    iosClientId: IOS_CLIENT_ID,
    expoClientId: EXPO_CLIENT_ID,
  });
  return { request, response, promptAsync };
};

export const googleSignInBackend = async (idToken: string) => {
  const response = await api.post('/api/auth/google-signin', { idToken });
  return response.data;
};
