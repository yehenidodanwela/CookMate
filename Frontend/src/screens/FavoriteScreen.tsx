import { Audio } from 'expo-av';
  // Play tap sound
  const playTapSound = async () => {
    try {
      const { sound } = await Audio.Sound.createAsync(
        require('../assets/audio/tap.mp3')
      );
      await sound.playAsync();
      setTimeout(() => sound.unloadAsync(), 1000);
    } catch (e) {}
  };
import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import BottomNav from '../components/common/BottomNav';
import RecipeCard from '../components/cooking/RecipeCard';
import RecipeDetailsModal from '../components/cooking/RecipeDetailsModal';
import AlertModal from '../components/common/AlertModal';
import { colors } from '../styles/colors';
import { spacing } from '../styles/spacing';

type FavoriteRecipe = {
  id: number | string;
  name: string;
  title?: string;
  image: string;
  duration: string;
  cookTimeMinutes?: number;
  servings: string;
  description: string;
  haveIngredients: string[];
  needIngredients: string[];
  additionalIngredients: string[];
  nutrition: {
    calories: string;
    protein: string;
    carbs: string;
    fat: string;
  };
  steps?: string[];
};

interface FavoriteScreenProps {
  onNavigate?: (screen: string, data?: any) => void;
  favoriteRecipes: FavoriteRecipe[];
  onToggleFavorite: (recipe: FavoriteRecipe) => void;
}

const FavoriteScreen: React.FC<FavoriteScreenProps> = ({
  onNavigate,
  favoriteRecipes,
  onToggleFavorite,
}) => {
  const [activeTab, setActiveTab] = useState('Favorite');
  const [selectedRecipe, setSelectedRecipe] = useState<FavoriteRecipe | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [removeModalVisible, setRemoveModalVisible] = useState(false);
  const [recipeToRemove, setRecipeToRemove] = useState<FavoriteRecipe | null>(null);

  const handleStartCooking = (recipe: FavoriteRecipe) => {
    setModalVisible(false);
    setSelectedRecipe(null);
    onNavigate?.('CookingSteps', { recipe, backScreen: 'Favorite' });
  };

  const handleRequestRemoveFavorite = (recipe: FavoriteRecipe) => {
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

  const emptyState = useMemo(
    () => (
      <View style={styles.emptyStateContainer}>
        <View style={styles.emptyIconCircle}>
          <Image
            source={require('../assets/images/icons/favourites.png')}
            style={styles.emptyIconImage}
            resizeMode="contain"
          />
        </View>
        <Text style={styles.emptyText}>No Favorite Recipes</Text>
      </View>
    ),
    []
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => {
            playTapSound();
            setTimeout(() => onNavigate?.('Home'), 120);
          }}
          accessibilityRole="button"
          accessibilityLabel="Go back to home"
        >
          <MaterialCommunityIcons name="chevron-left" size={30} color={colors.headings} />
        </TouchableOpacity>
        <Text style={styles.title}>My Favorites</Text>
      </View>

      {favoriteRecipes.length === 0 ? (
        emptyState
      ) : (
        <FlatList
          data={favoriteRecipes}
          keyExtractor={(item, index) => String(item.id || (item as any).title || index)}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={styles.columnWrapper}
          numColumns={2}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <View style={styles.cardWrapper}>
              <RecipeCard
                id={item.id || (item as any).title}
                name={item.name || (item as any).title}
                image={item.image}
                duration={item.duration || `${(item as any).cookTimeMinutes} min`}
                isFavorite={true}
                onToggleFavorite={() => handleRequestRemoveFavorite(item)}
                onPress={() => {
                  setSelectedRecipe(item);
                  setModalVisible(true);
                }}
              />
            </View>
          )}
        />
      )}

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
      />

      <BottomNav
        activeTab={activeTab}
        onTabPress={setActiveTab}
        onNavigate={onNavigate}
      />
    </View>
  );
};

export default FavoriteScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.appBackground,
  },
  header: {
    paddingTop: 52,
    paddingHorizontal: 22,
    marginBottom: 26,
    position: 'relative',
  },
  backButton: {
    position: 'absolute',
    left: 18,
    top: 46,
    zIndex: 1,
    marginTop: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.headings,
    textAlign: 'center',
  },
  emptyStateContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: -80,
  },
  emptyIconCircle: {
    width: 104,
    height: 104,
    borderRadius: 55,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  emptyIconImage: {
    width: 70,
    height: 70,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.headings,
    textAlign: 'center',
  },
  listContent: {
    paddingHorizontal: spacing.sm,
    paddingBottom: spacing.lg,
    paddingLeft: spacing.md,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  cardWrapper: {
    width: '48%',
  },
  removeAlertCard: {
    minHeight: 380,
    justifyContent: 'center',
  },
});
