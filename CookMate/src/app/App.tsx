// import React, { useState } from 'react';
// import { SafeAreaView, View, Text } from 'react-native';

// import AppButton from '../../src/components/common/AppButton';
// import BottomNav from '../components/common/BottomNav';

// export default function App() {
//   const [activeTab, setActiveTab] = useState('Home');

//   return (
//     <SafeAreaView style={{ flex: 1 }}>
//       {/* Main Content */}
//       <View style={{ flex: 1, padding: 20 }}>
//         <Text style={{ fontSize: 20, fontWeight: '500', marginBottom: 20 }}>
//           CookMate
//         </Text>

//         <AppButton
//           title="Get Started"
//           onPress={() => alert('Button pressed')}
//         />
//       </View>

//     {/* Bottom Navigation */}
//       <BottomNav activeTab={activeTab} onTabPress={setActiveTab} />
//     </SafeAreaView>
//   );
// }

import React, { useState } from 'react';
import { SafeAreaView } from 'react-native';
import HomeScreen from '../screens/HomeScreen';
import IngredientSelectionScreen from '../screens/cooking/IngredientSelectionScreen';
import AllergiesScreen from '../screens/cooking/AllergiesScreen';
import MealTypesScreen from '../screens/cooking/MealTypesScreen';
import DietPreferencesScreen from '../screens/cooking/DietPreferencesScreen';
import CuisineTypesScreen from '../screens/cooking/CuisineTypesScreen';
import RecipesScreen from '../screens/cooking/RecipesScreen';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<string>('Home');

  const handleNavigation = (screen: string) => {
    setCurrentScreen(screen);
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      {currentScreen === 'Home' ? (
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

