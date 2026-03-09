import React, { useState, useEffect } from 'react';
import { SafeAreaView, Text, TextInput } from 'react-native';
import { useFonts } from 'expo-font';

import SplashScreen from '../screens/auth/SplashScreen';
import WelcomeScreen from '../screens/auth/WelcomeScreen';
import CreateAnAccount from '../screens/auth/CreateAnAccount';
import SignUpScreen from "../screens/auth/SignUp";
import AdScreen from "../screens/SensorAD";
import HomeScreen from '../screens/HomeScreen';
import IngredientSelectionScreen from '../screens/cooking/IngredientSelectionScreen';
import AllergiesScreen from '../screens/cooking/AllergiesScreen';
import MealTypesScreen from '../screens/cooking/MealTypesScreen';
import DietPreferencesScreen from '../screens/cooking/DietPreferencesScreen';
import CuisineTypesScreen from '../screens/cooking/CuisineTypesScreen';
import ServingsScreen from '../screens/cooking/ServingsScreen';
import RecipesScreen from '../screens/cooking/RecipesScreen';
import { CookingStepsScreen } from '../screens/cooking';

import NetInfo from '@react-native-community/netinfo';
import NoInternetScreen from '../screens/auth/NoInternetScreen';


export default function App() {
  const [fontsLoaded] = useFonts({
    Poppins: require('../assets/fonts/poppins-regular.ttf'),
  });

  const [currentScreen, setCurrentScreen] = useState<string>('Splash');
  const [selectedRecipe, setSelectedRecipe] = useState<any>(null);
  const [isConnected, setIsConnected] = useState<boolean | null>(null);
  const handleNavigation = (screen: string, data?: any) => {
    if (screen === 'CookingSteps' && data?.recipe) {
      setSelectedRecipe(data.recipe);
    }
    setCurrentScreen(screen);
  };

  

  //If NO Internet ---> block app and show NoInternet

useEffect(() => {
  const unsubscribe = NetInfo.addEventListener(state => {
    setIsConnected(state.isConnected && state.isInternetReachable !== false);

  });

  return () => unsubscribe();
}, []);



if (isConnected===false){
    return(
      <SafeAreaView style={{flex:1}}>
        <NoInternetScreen onConnectionSuccess={() => setIsConnected(true)} />


      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      {currentScreen === 'Splash' ? (
        <SplashScreen onNavigate={() => handleNavigation('Welcome')} />
      ) : currentScreen === 'Welcome' ? (
        <WelcomeScreen onNavigate={handleNavigation} />
      ) : currentScreen === 'CreateAnAccount' ? (  
        <CreateAnAccount onNavigate={handleNavigation} />
      ) : currentScreen === 'SensorAD' ? (  
        <AdScreen onNavigate={handleNavigation} />
      ) : currentScreen === 'Home' ? (
        <HomeScreen onNavigate={handleNavigation} />
      )  :currentScreen==='SignUp'?(
        <SignUpScreen onNavigate={handleNavigation} />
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
      ) : currentScreen === 'Servings' ? (
        <ServingsScreen onNavigate={handleNavigation} />
      ) : currentScreen === 'Recipes' ? (
        <RecipesScreen onNavigate={handleNavigation} />
      ) : currentScreen === 'CookingSteps' && selectedRecipe ? (
        <CookingStepsScreen 
          route={{ params: { recipe: selectedRecipe } }} 
          onNavigate={handleNavigation} 
        />
      ) : null}
    </SafeAreaView>
  );
}
