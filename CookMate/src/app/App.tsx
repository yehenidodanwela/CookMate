import React, { useState, useEffect } from 'react';
import { SafeAreaView } from 'react-native';

import SplashScreen from '../screens/auth/SplashScreen';

import HomeScreen from '../screens/HomeScreen';
import IngredientSelectionScreen from '../screens/cooking/IngredientSelectionScreen';
import AllergiesScreen from '../screens/cooking/AllergiesScreen';
import MealTypesScreen from '../screens/cooking/MealTypesScreen';
import DietPreferencesScreen from '../screens/cooking/DietPreferencesScreen';
import CuisineTypesScreen from '../screens/cooking/CuisineTypesScreen';
import RecipesScreen from '../screens/cooking/RecipesScreen';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<string>('Splash');

  const handleNavigation = (screen: string) => {
    setCurrentScreen(screen);
  };


  return (
    <SafeAreaView style={{ flex: 1 }}>
      {currentScreen === 'Splash' ? (
        <SplashScreen onNavigate={() => handleNavigation('Home')} />
      ) : currentScreen === 'Home' ? (
        <HomeScreen onNavigate={handleNavigation} />
      ) : currentScreen === 'IngredientSelection' ? (
        <IngredientSelectionScreen onNavigate={handleNavigation} />
      ) : currentScreen === 'Allergies' ? (
        <AllergiesScreen onNavigate={handleNavigation} />
      ) : currentScreen === 'MealTypes' ? (
        <MealTypesScreen onNavigate={handleNavigation} />
      ) : currentScreen === 'DietPreferences' ? (
        <DietPreferencesScreen onNavigate={handleNavigation} />
      ) : currentScreen === 'CuisineTypes' ? (
        <CuisineTypesScreen onNavigate={handleNavigation} />
      ) : currentScreen === 'Recipes' ? (
        <RecipesScreen onNavigate={handleNavigation} />
      ) : null}
    </SafeAreaView>
  );
}
