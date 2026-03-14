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
import AlertModal from '../../components/common/AlertModal';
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
  const [activeTab, setActiveTab] = useState('');
  const [selectedRecipe, setSelectedRecipe] = useState<any>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [removeModalVisible, setRemoveModalVisible] = useState(false);
  const [recipeToRemove, setRecipeToRemove] = useState<any>(null);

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

  const handleRecipeFavoritePress = (recipe: any) => {
    const isFavorite = favoriteRecipes.some((favorite) => favorite.id === recipe.id);

    if (!isFavorite) {
      onToggleFavorite(recipe);
      return;
    }

    setRecipeToRemove(recipe);
    setRemoveModalVisible(true);
  };

  const handleConfirmRemoveFavorite = () => {
    if (recipeToRemove) {
      onToggleFavorite(recipeToRemove);
    }

    setRecipeToRemove(null);
    setRemoveModalVisible(false);
  };

  const handleCloseRemoveModal = () => {
    setRecipeToRemove(null);
    setRemoveModalVisible(false);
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
                onToggleFavorite={() => handleRecipeFavoritePress(item)}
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
          title="Back"
          onPress={handleBack}
          style={[buttonStyles.button, styles.backButtonStyle]}
        />
      </View>

      <BottomNav
        activeTab={activeTab}
        onTabPress={handleTabPress}
        onNavigate={onNavigate}
        requireExitConfirmation={true}
        exitConfirmationTitle="Are you sure you want to go?"
        exitConfirmationMessage="Once you leave this flow, your current cooking session will end and you may need to start again."
        exitConfirmationButtonText="Continue"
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

      <AlertModal
        visible={removeModalVisible}
        title="Are you sure you want to remove this from your favorites?"
        message="Once you remove this from your favorites you can’t see this recipe in My Favorites page. Don’t worry you can add more recipes again."
        onClose={handleCloseRemoveModal}
        onConfirm={handleConfirmRemoveFavorite}
        confirmButtonText="Remove"
        cardStyle={styles.removeAlertCard}
        buttonContainerStyle={styles.removeAlertButtonContainer}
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
  removeAlertCard: {
    minHeight: 380,
    justifyContent: 'center',
  },
  removeAlertButtonContainer: {
    marginTop: 12,
  },
});

export default RecipesScreen;
