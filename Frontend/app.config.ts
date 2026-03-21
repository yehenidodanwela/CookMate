import type { ExpoConfig } from 'expo/config';
import appJson from './app.json';

const expoConfig = appJson.expo as ExpoConfig;

const config: ExpoConfig = {
  ...expoConfig,
  extra: {
    ...(expoConfig.extra ?? {}),
    EXPO_PUBLIC_API_BASE_URL: process.env.EXPO_PUBLIC_API_BASE_URL,
  },
};

export default config;