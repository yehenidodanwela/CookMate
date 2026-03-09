import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import RecipeCard from '../../components/cooking/RecipeCard';
import BottomNav from '../../components/common/BottomNav';
import AppButton from '../../components/common/AppButton';
import RecipeDetailsModal from '../../components/cooking/RecipeDetailsModal';
import { colors } from '../../styles/colors';
import { spacing } from '../../styles/spacing';
import { buttonStyles } from '../../styles/buttonStyles';
import recipesData from '../../data/recipesData.json';

type RecipesScreenProps = {
  onNavigate: (screen: string, data?: any) => void;
  favoriteRecipes: any[];
  onToggleFavorite: (recipe: any) => void;
};

const RecipesScreen: React.FC<RecipesScreenProps> = ({
  onNavigate,
  favoriteRecipes,
  onToggleFavorite,
}) => {
  const [recipes, setRecipes] = useState(recipesData.slice(0, 6));
  const [activeTab, setActiveTab] = useState('Home');
  const [selectedRecipe, setSelectedRecipe] = useState<any>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const handleTabPress = (tab: string) => {
    setActiveTab(tab);
  };

  const handleGenerateMore = () => {
    // Add more recipes (duplicate existing ones for now)
    const newRecipes = [...recipes, ...recipesData];
    setRecipes(newRecipes);
  };

  const handleBack = () => {
    onNavigate('Servings');
  };

  const handleStartCooking = (recipe: any) => {
    setModalVisible(false);
    setSelectedRecipe(null);
    onNavigate('CookingSteps', { recipe, backScreen: 'Recipes' });
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <FlatList
          data={recipes}
          keyExtractor={(item, index) => `${item.id}-${index}`}
          numColumns={2}
          scrollEnabled={false}
          columnWrapperStyle={styles.columnWrapper}
          renderItem={({ item }) => (
            <View style={styles.cardWrapper}>
              <RecipeCard
                id={item.id}
                name={item.name}
                image={item.image}
                duration={item.duration}
                isFavorite={favoriteRecipes.some((recipe) => recipe.id === item.id)}
                onToggleFavorite={() => onToggleFavorite(item)}
                onPress={() => {
                  setSelectedRecipe(item);
                  setModalVisible(true);
                }}
              />
            </View>
          )}
        />
      </ScrollView>

      <View style={styles.buttonsContainer}>
        <AppButton
          title="Generate More"
          onPress={() => {}}
          style={[buttonStyles.button, styles.generateButton]}
        />

        <AppButton
          title="Back"
          onPress={handleBack}
          style={[buttonStyles.button, styles.backButtonStyle]}
        />
      </View>

      <BottomNav
        activeTab={activeTab}
        onTabPress={handleTabPress}
        onNavigate={onNavigate}
      />

      <RecipeDetailsModal
        visible={modalVisible}
        recipe={selectedRecipe}
        onClose={() => {
          setModalVisible(false);
          setSelectedRecipe(null);
        }}
        onStartCooking={handleStartCooking}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.appBackground,
    paddingTop: 60,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: spacing.md,
    paddingHorizontal: spacing.xs,
  },
  cardWrapper: {
    width: '48%',
    paddingHorizontal: spacing.xs,
  },
  generateButton: {
    backgroundColor: colors.primary,
    alignSelf: 'center',
    width: 257,
  },
  backButtonStyle: {
    backgroundColor: colors.primary,
    alignSelf: 'center',
    width: 150,
  },
  buttonsContainer: {
    flexDirection: 'column',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    backgroundColor: colors.appBackground,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 10,
  },
});

export default RecipesScreen;
