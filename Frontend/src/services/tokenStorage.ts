import AsyncStorage from "@react-native-async-storage/async-storage";

// Install: npx expo install @react-native-async-storage/async-storage

export const saveToken = async (token: string) => {
  await AsyncStorage.setItem("userToken", token);
};

export const getStoredToken = async (): Promise<string | null> => {
  return await AsyncStorage.getItem("userToken");
};

export const removeToken = async () => {
  await AsyncStorage.removeItem("userToken");
};