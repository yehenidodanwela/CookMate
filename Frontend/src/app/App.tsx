import React, { useState, useEffect, useRef } from 'react';
import { SafeAreaView, ActivityIndicator, View, AppState, Alert } from 'react-native';
import { useFonts } from 'expo-font';

import SplashScreen from '../screens/auth/SplashScreen';
import WelcomeScreen from '../screens/auth/WelcomeScreen';
import CreateAnAccount from '../screens/auth/CreateAnAccount';
import SignUpScreen from "../screens/auth/SignUp";
import SignInScreen from "../screens/auth/SignIn";
import AdScreen from "../screens/SensorAD";
import ForgotPassword1Screen from '../screens/auth/ForgotPassword1';
import ForgotPassword2Screen from '../screens/auth/ForgotPassword2';
import NewPasswordScreen from '../screens/auth/NewPassword';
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

import IoTConnectionScreen from '../screens/iot/connectionScreen';
import PairDeviceScreen from '../screens/iot/pairDevice';
import NetInfo from '@react-native-community/netinfo';
import NoInternetScreen from '../screens/auth/NoInternetScreen';
import { backgroundMusic } from '../services/audio/backgroundMusic';
import { uiSounds } from '../services/audio/uiSounds';
import { voiceService } from '../services/voice';
import {
  fetchIngredientCategories, IngredientCategory,
  fetchAllMealTypes, MealTypeItem,
  fetchAllCuisineTypes, CuisineTypeItem,
  fetchAllDietPreferences, DietPreferenceItem,
  fetchAllAllergies, AllergyItem
} from '../services/api';
import { getProfile, updateAllergies, updateFavorites } from '../services/authService';
import { loadUserAllergies, saveUserAllergies } from '../services/storage';
import { getStoredToken } from '../services/tokenStorage';
import { generateRecipes } from '../services/api/aiService';
import { addFavorite, removeFavorite, getFavorites } from '../services/favoritesService';

export default function App() {
  // Prime TTS engine and voice as soon as possible
  useEffect(() => {
    // Fire and forget, no need to await
    voiceService.warmUp();
    voiceService.primeEngine();
  }, []);
  const [fontsLoaded, fontError] = useFonts({
    Poppins: require('../assets/fonts/poppins-regular.ttf'),
  });

  // Start app with Splash screen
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
  const [mealTypeList, setMealTypeList] = useState<MealTypeItem[]>([]);
  const [cuisineTypeList, setCuisineTypeList] = useState<CuisineTypeItem[]>([]);
  const [dietTypeList, setDietTypeList] = useState<DietPreferenceItem[]>([]);
  const [allergyList, setAllergyList] = useState<AllergyItem[]>([]);
  const [servings, setServings] = useState<string>('1');
  const [isConnected, setIsConnected] = useState<boolean | null>(null);
  const [resetCode, setResetCode] = useState<string | null>(null);
  const [aiRecipes, setAiRecipes] = useState<any[]>([]);
  const [isLoadingRecipes, setIsLoadingRecipes] = useState(false);
  const hasSpokenHomeGreetingRef = useRef(false);
  const navigationFlowIdRef = useRef(0);

  const handleNavigation = (screen: string, data?: any) => {
    navigationFlowIdRef.current += 1;
    const flowId = navigationFlowIdRef.current;


    // ...existing code...

    const loggedOutScreens = ['Splash', 'Welcome', 'CreateAnAccount', 'SignIn', 'SignUp'];
    if (loggedOutScreens.includes(screen)) {
      setPersonalDetails({ name: '', email: '' });
      setFavoriteRecipes([]);
      setUserAllergies([]);
      setSelectedIngredients([]);
      setSelectedMealTypes([]);
      setSelectedDietPreferences([]);
      setSelectedCuisineTypes([]);
      setServings('1');
      hasSpokenHomeGreetingRef.current = false;
    }

    if (currentScreen === 'Home' && screen !== 'Home') {
      void voiceService.stop();
    }

    // Manage reset code storage for the password-reset flow.
    if (screen === 'NewPassword') {
      setResetCode(data?.resetCode ?? null);
    } else {
      setResetCode(null);
    }

    void backgroundMusic.resume();

    if (screen === 'Home') {
      setSelectedIngredients([]);
      setSelectedMealTypes([]);
      setSelectedDietPreferences([]);
      setSelectedCuisineTypes([]);
      setServings('1');

      void (async () => {
        void uiSounds.playHomeSparkle();
        await new Promise<void>((resolve) => setTimeout(resolve, 120));

        if (navigationFlowIdRef.current !== flowId) {
          return;
        }

        // Greeting TTS now handled in HomeScreen for perfect sync with text
      })();
    }

    if (screen === 'Recipes') {
      setIsLoadingRecipes(true);
      setAiRecipes([]);
      void (async () => {
        try {
          // Map selected ingredient IDs to their string names for the AI backend
          const selectedIngredientNames: string[] = [];
          const findNames = (items: any[]) => {
            for (const item of items) {
              if (selectedIngredients.includes(item.id)) {
                selectedIngredientNames.push(item.name);
              }
              if (item.children) {
                findNames(item.children);
              }
            }
          };
          findNames(prefetchedIngredientCategories.flatMap(c => c.ingredients));

          const mealTypeName = mealTypeList.find(m => m.id === selectedMealTypes[0])?.name || selectedMealTypes[0] || "";
          const cuisineName = cuisineTypeList.find(c => c.id === selectedCuisineTypes[0])?.name || selectedCuisineTypes[0] || "";
          const dietName = dietTypeList.find(d => d.id === selectedDietPreferences[0])?.name || selectedDietPreferences[0] || "";
          const allergyNames = userAllergies.map(id => allergyList.find(a => a.id === id)?.name || id);

          const result = await generateRecipes({
            selectedIngredients: selectedIngredientNames,
            allergies: allergyNames,
            servings: parseInt(servings),
            meal_type: mealTypeName,
            cuisine: cuisineName,
            diet_tag: dietName,
          });
          setAiRecipes(result.recipes);
        } catch (error: any) {
          console.error("Failed to generate recipes:", error);
          Alert.alert("Recipe Generation Error", error?.message || String(error));
        } finally {
          setIsLoadingRecipes(false);
        }
      })();
    }

    if (screen === 'CookingSteps' && data?.recipe) {
      setSelectedRecipe(data.recipe);
      setCookingBackScreen(data?.backScreen ?? 'Recipes');
    }
    setCurrentScreen(screen);
  };

  const handleToggleFavoriteRecipe = (recipe: any) => {
    const id = recipe.id || recipe.title;
    const exists = favoriteRecipes.some((favorite) => (favorite.id || favorite.title) === id);

    setFavoriteRecipes((prev) => {
      let newFavorites: any[];
      if (exists) {
        newFavorites = prev.filter((favorite) => (favorite.id || favorite.title) !== id);
      } else {
        newFavorites = [...prev, { ...recipe, id }];
      }

      void (async () => {
        try {
          const token = await getStoredToken();
          if (token) {
            await updateFavorites(token, newFavorites);
          }
        } catch (error) {
          console.warn('Failed to update favorites in Firebase:', error);
        }
      })();

      return newFavorites;
    });
  };

  const handleUserAllergiesChange = (allergies: string[]) => {
    if (JSON.stringify(allergies) === JSON.stringify(userAllergies)) {
      return;
    }

    setUserAllergies(allergies);
    void saveUserAllergies(allergies);

    void (async () => {
      try {
        const token = await getStoredToken();
        if (!token) return;
        await updateAllergies(token, allergies);
      } catch (error) {
        console.warn('Failed to update allergies in Firebase:', error);
      }
    })();
  };

  const loadUserProfile = async (): Promise<string> => {
    const token = await getStoredToken();
    if (!token) {
      return personalDetails.name.trim() || 'Chef';
    }

    try {
      const profile = await getProfile(token);
      const firstName = profile?.data?.firstName ?? '';
      const lastName = profile?.data?.lastName ?? '';
      const email = profile?.data?.email ?? personalDetails.email;
      const fullName = `${firstName} ${lastName}`.trim() || personalDetails.name || 'Chef';

      setPersonalDetails({ name: fullName, email });
      return firstName || personalDetails.name.split(' ')[0] || 'Chef';
    } catch {
      return personalDetails.name.split(' ')[0] || 'Chef';
    }
  };


 //continuously reading current ninternet cnenction status
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsConnected(state.isConnected && state.isInternetReachable !== false);
    });
    return () => unsubscribe();
  }, []);

  const loadUserSessionData = async () => {
    const name = await loadUserProfile();

    let allergies: string[] = [];
    const token = await getStoredToken();
    if (token) {
      try {
        const profile = await getProfile(token);
        allergies = Array.isArray(profile?.data?.allergies) ? profile.data.allergies : [];
      } catch {
        allergies = await loadUserAllergies();
      }
      try {
        const favorites = await getFavorites(token);
        if (Array.isArray(favorites)) {
          setFavoriteRecipes(favorites);
        }
      } catch (error) {
        console.warn('Failed to fetch favorite recipes:', error);
      }
    } else {
      allergies = await loadUserAllergies();
      setFavoriteRecipes([]); // Clear favorites if no user is signed in
    }

    setUserAllergies(allergies);
    await saveUserAllergies(allergies);
    return name;
  };

  useEffect(() => {
    void (async () => {
      try {
        const [categories, meals, cuisines, diets, allergiesData] = await Promise.all([
          fetchIngredientCategories(),
          fetchAllMealTypes(),
          fetchAllCuisineTypes(),
          fetchAllDietPreferences(),
          fetchAllAllergies(),
        ]);
        setPrefetchedIngredientCategories(categories);
        setMealTypeList(meals);
        setCuisineTypeList(cuisines);
        setDietTypeList(diets);
        setAllergyList(allergiesData);
      } catch {
        // Ingredient screen has its own retry/error handling.
      }

      await loadUserSessionData();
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

  if (isConnected === false) {
    return (
      <SafeAreaView style={{ flex: 1 }}>
        <NoInternetScreen onConnectionSuccess={() => setIsConnected(true)} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      {currentScreen === 'Splash' ? (
        <SplashScreen onNavigate={handleNavigation} />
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
      ) : currentScreen === 'NewPassword' ? (
        <NewPasswordScreen onNavigate={handleNavigation} resetCode={resetCode ?? undefined} />
      ) : currentScreen === 'Home' ? (
        <HomeScreen onNavigate={handleNavigation} userName={personalDetails.name} />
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
      ) : currentScreen === 'connectionScreen' ? (
        <IoTConnectionScreen onNavigate={handleNavigation} />
      ) : currentScreen === 'pairDevice' ? (
        <PairDeviceScreen onNavigate={handleNavigation} />  
      ) : currentScreen === 'Favorite' ? (
        <FavoriteScreen
          onNavigate={handleNavigation}
          favoriteRecipes={favoriteRecipes}
          onToggleFavorite={handleToggleFavoriteRecipe}
        />
      ) : currentScreen === 'SignUp' ? (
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
          recipes={aiRecipes}
          isLoading={isLoadingRecipes}
        />
      ) : currentScreen === 'CookingSteps' && selectedRecipe ? (
        <CookingStepsScreen
          route={{ params: { recipe: selectedRecipe, backScreen: cookingBackScreen } }}
          onNavigate={handleNavigation}
<<<<<<< HEAD
          onAddFavorite={handleToggleFavoriteRecipe}
          favoriteRecipes={favoriteRecipes}
=======
          favoriteRecipes={favoriteRecipes}
          onAddFavorite={handleToggleFavoriteRecipe}
>>>>>>> main
        />
      ) : null}
    </SafeAreaView>
  );
}