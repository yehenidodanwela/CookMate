import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import RecipeCard from '../../components/cooking/RecipeCard';
import BottomNav from '../../components/common/BottomNav';
import AppButton from '../../components/common/AppButton';
import RecipeDetailsModal from '../../components/cooking/RecipeDetailsModal';
import AlertModal from '../../components/common/AlertModal';
import { colors } from '../../styles/colors';
import { spacing } from '../../styles/spacing';
import { buttonStyles } from '../../styles/buttonStyles';

type RecipesScreenProps = {
  onNavigate: (screen: string, data?: any) => void;
  favoriteRecipes: any[];
  onToggleFavorite: (recipe: any) => void;
  recipes?: any[];
  isLoading?: boolean;
};

const RecipesScreen: React.FC<RecipesScreenProps> = ({
  onNavigate,
  favoriteRecipes,
  onToggleFavorite,
  recipes = [],
  isLoading = false,
}) => {
  const [activeTab, setActiveTab] = useState('Home');
  const [selectedRecipe, setSelectedRecipe] = useState<any>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [removeModalVisible, setRemoveModalVisible] = useState(false);
  const [recipeToRemove, setRecipeToRemove] = useState<any>(null);

  const handleBack = () => {
    onNavigate('Servings');
  };

  const handleStartCooking = (recipe: any) => {
    setModalVisible(false);
    setSelectedRecipe(null);
    onNavigate('CookingSteps', { recipe, backScreen: 'Recipes' });
  };

  const handleRecipeFavoritePress = (recipe: any) => {
  const isFavorite = favoriteRecipes.some(
    (favorite) => favorite.id === recipe.title || favorite.title === recipe.title
  );
  if (!isFavorite) {
    // Add to favorites — pass full recipe with id set to title
    onToggleFavorite({ ...recipe, id: recipe.title });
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

  if (isLoading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Generating recipes for you... 🍳</Text>
      </View>
    );
  }

  if (recipes.length === 0) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={styles.loadingText}>No recipes found. Try different ingredients!</Text>
        <AppButton
          title="Back"
          onPress={handleBack}
          style={[buttonStyles.button, styles.backButtonStyle]}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <FlatList
          data={recipes}
          keyExtractor={(item, index) => `${item.title}-${index}`}
          numColumns={2}
          scrollEnabled={false}
          columnWrapperStyle={styles.columnWrapper}
          renderItem={({ item }) => (
            <View style={styles.cardWrapper}>
              <RecipeCard
                id={item.title}
                name={item.title}
                image={item.image ?? null}
                duration={`${item.cookTimeMinutes} min`}
                isFavorite={favoriteRecipes.some((recipe) => recipe.title === item.title || recipe.id === item.title
          )}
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
        onTabPress={setActiveTab}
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
        message="Once you remove this from your favorites you can't see this recipe in My Favorites page."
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
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 16,
    color: colors.bodyText,
    fontSize: 14,
    textAlign: 'center',
    paddingHorizontal: 20,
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