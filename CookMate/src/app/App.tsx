// src/app/App.tsx
import React from 'react';
import { StatusBar } from 'react-native';
import { PaperProvider } from 'react-native-paper';
import { NavigationContainer } from '@react-navigation/native';

// We'll create these context providers later
// import { AuthProvider } from '@contexts/AuthContext';
// import { RecipeProvider } from '@contexts/RecipeContext';
// import { IoTProvider } from '@contexts/IoTContext';

import SplashScreen from '../screens/auth/SplashScreen';

// Temporary main screen
import MainScreen from '../screens/recipes/RecipeListScreen';

// Theme
import { theme } from '../themes';

export default function App() {
  return (
    <PaperProvider theme={theme}>
      <NavigationContainer>
        <StatusBar barStyle="dark-content" />
        <SplashScreen />
        {/* <MainScreen /> */}
      </NavigationContainer>
    </PaperProvider>
  );
}