import * as Google from "expo-auth-session/providers/google";
import * as WebBrowser from "expo-web-browser";
import api from "./api";
import { GoogleAuthProvider, signInWithCredential } from "firebase/auth";
import { auth, GOOGLE_ANDROID_CLIENT_ID, GOOGLE_WEB_CLIENT_ID } from "./firebase";
import { ANDROID_CLIENT_ID, EXPO_CLIENT_ID, IOS_CLIENT_ID } from "../config/googleConfig";

WebBrowser.maybeCompleteAuthSession();

// You must set these in your config/googleConfig.ts or .env
const ANDROID_ID = ANDROID_CLIENT_ID || GOOGLE_ANDROID_CLIENT_ID;

export const useGoogleAuth = () => {
  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    androidClientId: ANDROID_ID,
    webClientId: GOOGLE_WEB_CLIENT_ID,
    expoClientId: EXPO_CLIENT_ID,
    iosClientId: IOS_CLIENT_ID,
  });
  return { request, response, promptAsync };
};

export const googleSignInBackend = async (firebaseIdToken: string) => {
  const response = await api.post("/api/auth/google-signin", { idToken: firebaseIdToken });
  return response.data;
};

export const getGoogleIdTokenFromAuthResponse = (
  // expo-auth-session's Google response typing varies by version; treat as unknown and
  // safely probe the known fields that may contain the id token.
  response: unknown
): string | null => {
  const r = response as any;
  // `useIdTokenAuthRequest` returns the ID token at `authentication.idToken` on many platforms/versions,
  // but some versions put it on `params.id_token`.
  return (r?.authentication?.idToken as string | undefined) ?? (r?.params?.id_token as string | undefined) ?? null;
};

export const signInToFirebaseWithGoogleIdToken = async (googleIdToken: string) => {
  const credential = GoogleAuthProvider.credential(googleIdToken);
  const userCredential = await signInWithCredential(auth, credential);
  const firebaseIdToken = await userCredential.user.getIdToken();
  return { userCredential, firebaseIdToken };
};
