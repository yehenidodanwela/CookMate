import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';
import React, { useState, useEffect, useRef } from 'react';
import { SafeAreaView, ActivityIndicator, View, AppState } from 'react-native';
import { useFonts } from 'expo-font';

import SplashScreen from '../screens/auth/SplashScreen';
import WelcomeScreen from '../screens/auth/WelcomeScreen';
import CreateAnAccount from '../screens/auth/CreateAnAccount';
import SignUpScreen from "../screens/auth/SignUp";
import SignInScreen from "../screens/auth/SignIn";
import AdScreen from "../screens/SensorAD";
import ForgotPassword1Screen from '../screens/auth/ForgotPassword1';
import ForgotPassword2Screen from '../screens/auth/ForgotPassword2';
import HomeScreen from '../screens/HomeScreen';
import { ProfileScreen } from '../screens/profile';
import ProfileAllergiesScreen from '../screens/profile/ProfileAllergiesScreen';
import DeleteAccountScreen from '../screens/profile/DeleteAccountScreen';
import TermsConditionsScreen from '../screens/profile/TermsConditionsScreen';
import AboutScreen from '../screens/profile/AboutScreen';
import HelpSupportScreen from '../screens/profile/HelpSupportScreen';
import PersonalDetailsScreen from '../screens/profile/PersonalDetailsScreen';
import EditPersonalDetailsScreen from '../screens/profile/EditPersonalDetailsScreen';
import IngredientSelectionScreen from '../screens/cooking/IngredientSelectionScreen';
import AllergiesScreen from '../screens/cooking/AllergiesScreen';
import MealTypesScreen from '../screens/cooking/MealTypesScreen';
import DietPreferencesScreen from '../screens/cooking/DietPreferencesScreen';
import CuisineTypesScreen from '../screens/cooking/CuisineTypesScreen';
import ServingsScreen from '../screens/cooking/ServingsScreen';
import RecipesScreen from '../screens/cooking/RecipesScreen';
import { CookingStepsScreen } from '../screens/cooking';
import FavoriteScreen from '../screens/FavoriteScreen';

import NetInfo from '@react-native-community/netinfo';
import NoInternetScreen from '../screens/auth/NoInternetScreen';
import { backgroundMusic } from '../services/audio/backgroundMusic';
import { uiSounds } from '../services/audio/uiSounds';
import { voiceService } from '../services/voice';
import { fetchIngredientCategories, fetchUserAllergies, IngredientCategory, updateUserAllergies } from '../services/api';
import { loadUserAllergies, saveUserAllergies } from '../services/storage';


const DEFAULT_USER_ID = 'cookmate-default-user';


export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    Poppins: require('../assets/fonts/poppins-regular.ttf'),
  });

  const [currentScreen, setCurrentScreen] = useState<string>('Splash');
  const [selectedRecipe, setSelectedRecipe] = useState<any>(null);
  const [personalDetails, setPersonalDetails] = useState({
    name: '',
    email: '',
  });
  const [cookingBackScreen, setCookingBackScreen] = useState<string>('Recipes');
  const [favoriteRecipes, setFavoriteRecipes] = useState<any[]>([]);
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [prefetchedIngredientCategories, setPrefetchedIngredientCategories] = useState<IngredientCategory[]>([]);
  const [userAllergies, setUserAllergies] = useState<string[]>([]);
  const [selectedMealTypes, setSelectedMealTypes] = useState<string[]>([]);
  const [selectedDietPreferences, setSelectedDietPreferences] = useState<string[]>([]);
  const [selectedCuisineTypes, setSelectedCuisineTypes] = useState<string[]>([]);
  const [servings, setServings] = useState<string>('1');
  const [isConnected, setIsConnected] = useState<boolean | null>(null);
  const hasSpokenHomeGreetingRef = useRef(false);
  const navigationFlowIdRef = useRef(0);

  const fetchUserProfile = async () => {
  try {
    const idToken = await AsyncStorage.getItem('idToken');
    if (!idToken) return;
    const response = await api.get('/api/auth/me', {
      headers: { Authorization: `Bearer ${idToken}` },
    });
    const { firstName, lastName, email } = response.data.data;
    setPersonalDetails({
      name: `${firstName} ${lastName}`,
      email: email,
    });
  } catch (error) {
    // Keep empty if fetch fails
  }
};

const fetchFavorites = async () => {
  try {
    const idToken = await AsyncStorage.getItem('idToken');
    if (!idToken) return;
    const response = await api.get('/api/recipes/favorites', {
      headers: { Authorization: `Bearer ${idToken}` },
    });
    if (response.data?.data) {
      setFavoriteRecipes(response.data.data);
    }
  } catch (error) {
    // Keep local state if fetch fails
  }
};

  const handleNavigation = (screen: string, data?: any) => {
    navigationFlowIdRef.current += 1;
    const flowId = navigationFlowIdRef.current;

    if (currentScreen === 'Home' && screen !== 'Home') {
      void voiceService.stop();
    }
    if (screen === 'Home' || screen === 'PersonalDetails') {
      void fetchUserProfile();
    }
    if (screen === 'Home' || screen === 'Favorite') {
      void fetchFavorites();
   }

    void backgroundMusic.resume();

    if (screen === 'Home') {
      setSelectedIngredients([]);
      setSelectedMealTypes([]);
      setSelectedDietPreferences([]);
      setSelectedCuisineTypes([]);
      setServings('1');

      void (async () => {
        // Start sparkle immediately, then begin TTS shortly after it starts.
        void uiSounds.playHomeSparkle();
        await new Promise<void>((resolve) => setTimeout(resolve, 120));

        // If user navigated away while sparkle started, skip TTS entirely.
        if (navigationFlowIdRef.current !== flowId) {
          return;
        }

        if (!hasSpokenHomeGreetingRef.current) {
          hasSpokenHomeGreetingRef.current = true;
          await voiceService.speakHomeGreeting(personalDetails.name.split(' ')[0] || 'there');
        }
      })();
    }

    if (screen === 'CookingSteps' && data?.recipe) {
      setSelectedRecipe(data.recipe);
      setCookingBackScreen(data?.backScreen ?? 'Recipes');
    }
    setCurrentScreen(screen);
  };

  const handleToggleFavoriteRecipe = async (recipe: any) => {
    try {
      const idToken = await AsyncStorage.getItem('idToken');
      const exists = favoriteRecipes.some(
        (fav) => fav.id === recipe.id || fav.title === recipe.title
      );
    if (exists) {
      // Remove from backend
      await api.delete(`/api/recipes/favorites/${recipe.id}`, {
        headers: { Authorization: `Bearer ${idToken}` },
      });
      setFavoriteRecipes((prev) => prev.filter((fav) => fav.id !== recipe.id));
    } else {
      // Add to backend
      await api.post('/api/recipes/favorites', 
        { recipe },
        { headers: { Authorization: `Bearer ${idToken}` } }
      );
      setFavoriteRecipes((prev) => [...prev, recipe]);
    }
  } catch (error) {
    // Fall back to local state update if backend fails
    setFavoriteRecipes((prev) => {
      const exists = prev.some((fav) => fav.id === recipe.id);
      if (exists) return prev.filter((fav) => fav.id !== recipe.id);
      return [...prev, recipe];
    });
  }
};

  const handleUserAllergiesChange = (allergies: string[]) => {
    if (JSON.stringify(allergies) === JSON.stringify(userAllergies)) {
      return;
    }

    setUserAllergies(allergies);
    void saveUserAllergies(allergies);
    void updateUserAllergies(DEFAULT_USER_ID, allergies);
  };

  

  //If NO Internet ---> block app and show NoInternet

useEffect(() => {
  const unsubscribe = NetInfo.addEventListener(state => {
    setIsConnected(state.isConnected && state.isInternetReachable !== false);

  });

  return () => unsubscribe();
}, []);

useEffect(() => {
  void (async () => {
    try {
      const categories = await fetchIngredientCategories();
      setPrefetchedIngredientCategories(categories);
    } catch {
      // Ingredient screen has its own retry/error handling.
    }

    const apiAllergies = await fetchUserAllergies(DEFAULT_USER_ID);
    if (apiAllergies) {
      setUserAllergies(apiAllergies);
      await saveUserAllergies(apiAllergies);
      return;
    }

    const storedAllergies = await loadUserAllergies();
    setUserAllergies(storedAllergies);
  })();
}, []);

useEffect(() => {
  void (async () => {
    await backgroundMusic.start();
    await backgroundMusic.resume();
    await uiSounds.preloadInteractionSounds();
  })();

  void voiceService.warmUp();
  void voiceService.primeEngine();

  const subscription = AppState.addEventListener('change', (nextState) => {
    if (nextState === 'active') {
      void backgroundMusic.resume();
    } else {
      void backgroundMusic.pause();
    }
  });

  return () => {
    subscription.remove();
    void backgroundMusic.stop();
  };
}, []);

if (!fontsLoaded && !fontError) {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator size="large" color="#FD7E0F" />
    </View>
  );
}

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
      ) : currentScreen === 'SignIn' ? (  
        <SignInScreen onNavigate={handleNavigation} />
      ) : currentScreen === 'SensorAD' ? (  
        <AdScreen onNavigate={handleNavigation} />
      ) : currentScreen === 'ForgotPassword1' ? (  
        <ForgotPassword1Screen onNavigate={handleNavigation} />
      ) : currentScreen === 'ForgotPassword2' ? (  
        <ForgotPassword2Screen onNavigate={handleNavigation} />
      
      ) : currentScreen === 'Home' ? (
        <HomeScreen onNavigate={handleNavigation}
          username={personalDetails.name.split(' ')[0]}
        />
      ) : currentScreen === 'Profile' ? (
        <ProfileScreen onNavigate={handleNavigation} />
      ) : currentScreen === 'PersonalDetails' ? (
        <PersonalDetailsScreen
          onNavigate={handleNavigation}
          personalDetails={personalDetails}
        />
      ) : currentScreen === 'EditPersonalDetails' ? (
        <EditPersonalDetailsScreen
          onNavigate={handleNavigation}
          personalDetails={personalDetails}
          onSaveDetails={setPersonalDetails}
        />
      ) : currentScreen === 'ProfileAllergies' ? (
        <ProfileAllergiesScreen
          onNavigate={handleNavigation}
          selectedAllergies={userAllergies}
          onSelectedAllergiesChange={handleUserAllergiesChange}
        />
      ) : currentScreen === 'DeleteAccount' ? (
        <DeleteAccountScreen onNavigate={handleNavigation} />
      ) : currentScreen === 'TermsConditions' ? (
        <TermsConditionsScreen onNavigate={handleNavigation} />
      ) : currentScreen === 'About' ? (
        <AboutScreen onNavigate={handleNavigation} />
      ) : currentScreen === 'HelpSupport' ? (
        <HelpSupportScreen onNavigate={handleNavigation} />
      ) : currentScreen === 'Favorite' ? (
        <FavoriteScreen
          onNavigate={handleNavigation}
          favoriteRecipes={favoriteRecipes}
          onToggleFavorite={handleToggleFavoriteRecipe}
        />
      )  :currentScreen==='SignUp'?(
        <SignUpScreen onNavigate={handleNavigation} />
      ) : currentScreen === 'IngredientSelection' ? (
        <IngredientSelectionScreen
          onNavigate={handleNavigation}
          selectedIngredients={selectedIngredients}
          onSelectedIngredientsChange={setSelectedIngredients}
          initialIngredientCategories={prefetchedIngredientCategories}
          onIngredientCategoriesLoaded={setPrefetchedIngredientCategories}
        />
      ) : currentScreen === 'Allergies' ? (
        <AllergiesScreen
          onNavigate={handleNavigation}
          selectedAllergies={userAllergies}
          onSelectedAllergiesChange={handleUserAllergiesChange}
        />
      ) : currentScreen === 'MealTypes' ? (
        <MealTypesScreen
          onNavigate={handleNavigation}
          selectedMealTypes={selectedMealTypes}
          onSelectedMealTypesChange={setSelectedMealTypes}
        />
      ) : currentScreen === 'DietPreferences' ? (
        <DietPreferencesScreen
          onNavigate={handleNavigation}
          selectedDietPreferences={selectedDietPreferences}
          onSelectedDietPreferencesChange={setSelectedDietPreferences}
        />
      ) : currentScreen === 'CuisineTypes' ? (
        <CuisineTypesScreen
          onNavigate={handleNavigation}
          selectedCuisineTypes={selectedCuisineTypes}
          onSelectedCuisineTypesChange={setSelectedCuisineTypes}
        />
      ) : currentScreen === 'Servings' ? (
        <ServingsScreen
          onNavigate={handleNavigation}
          servings={servings}
          onServingsChange={setServings}
        />
      ) : currentScreen === 'Recipes' ? (
        <RecipesScreen
          onNavigate={handleNavigation}
          favoriteRecipes={favoriteRecipes}
          onToggleFavorite={handleToggleFavoriteRecipe}
        />
      ) : currentScreen === 'CookingSteps' && selectedRecipe ? (
        <CookingStepsScreen 
          route={{ params: { recipe: selectedRecipe, backScreen: cookingBackScreen } }} 
          onNavigate={handleNavigation} 
        />
      ) : null}

    </SafeAreaView>
  );
}
