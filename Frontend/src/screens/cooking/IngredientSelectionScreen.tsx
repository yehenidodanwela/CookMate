import React, { useEffect, useState, useMemo, useCallback } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  Text,
  Image,
  FlatList,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AppButton from '../../components/common/AppButton';
import AlertModal from '../../components/common/AlertModal';
import BottomNav from '../../components/common/BottomNav';
import SearchBar from '../../components/cooking/SearchBar';
import IngredientCard from '../../components/cooking/IngredientCard';
import { fetchIngredientCategories, IngredientCategory } from '../../services/api';
import { colors } from '../../styles/colors';
import { uiSounds } from '../../services/audio/uiSounds';

const { width } = Dimensions.get('window');
const INGREDIENT_CACHE_KEY = 'cookmate_ingredient_categories_cache_v1';

interface IngredientSelectionScreenProps {
  onNavigate?: (screen: string) => void;
  selectedIngredients?: string[];
  onSelectedIngredientsChange?: (ingredients: string[]) => void;
  initialIngredientCategories?: IngredientCategory[];
  onIngredientCategoriesLoaded?: (categories: IngredientCategory[]) => void;
}

const IngredientSelectionScreen: React.FC<IngredientSelectionScreenProps> = ({
  onNavigate,
  selectedIngredients: initialSelectedIngredients = [],
  onSelectedIngredientsChange,
  initialIngredientCategories = [],
  onIngredientCategoriesLoaded,
}) => {
  const [activeTab, setActiveTab] = useState('Cooking');
  const [searchQuery, setSearchQuery] = useState('');
  const [ingredientCategories, setIngredientCategories] = useState<IngredientCategory[]>(initialIngredientCategories);
  const [ingredientsError, setIngredientsError] = useState<string | null>(null);
  const [hasCompletedInitialIngredientLoad, setHasCompletedInitialIngredientLoad] = useState(false);
  const [categorySelectionVersion, setCategorySelectionVersion] = useState<Record<string, number>>({});
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>(initialSelectedIngredients);
  const [showAlert, setShowAlert] = useState(false);

  const loadIngredients = async () => {
    setIngredientsError(null);

    try {
      const categories = await fetchIngredientCategories();
      setIngredientCategories(categories);
      onIngredientCategoriesLoaded?.(categories);
      await AsyncStorage.setItem(INGREDIENT_CACHE_KEY, JSON.stringify(categories));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load ingredients.';
      if (ingredientCategories.length === 0) {
        setIngredientsError(message);
      }
    } finally {
      setHasCompletedInitialIngredientLoad(true);
    }
  };

  useEffect(() => {
    if (initialIngredientCategories.length > 0) {
      setIngredientCategories(initialIngredientCategories);
      setHasCompletedInitialIngredientLoad(true);
    }
  }, [initialIngredientCategories]);

  useEffect(() => {
    // Show screen immediately, load ingredients in background
    const hydrateAndRefresh = async () => {
      let cacheLoaded = false;
      try {
        const cached = await AsyncStorage.getItem(INGREDIENT_CACHE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached) as IngredientCategory[];
          if (Array.isArray(parsed)) {
            setIngredientCategories(parsed);
            cacheLoaded = true;
          }
        }
      } catch {
        // Ignore cache parsing errors and continue with API fetch.
      }
      // Always fetch in background
      loadIngredients();
      // If no cache, show loading indicator
      if (!cacheLoaded) {
        setHasCompletedInitialIngredientLoad(false);
      }
    };
    void hydrateAndRefresh();
  }, []);

  useEffect(() => {
    setSelectedIngredients(initialSelectedIngredients);
  }, [initialSelectedIngredients]);

  // Filter ingredients based on search query
  const filteredCategories = useMemo(() => {
    const filterIngredientTree = (ingredients: IngredientCategory['ingredients'], query: string): IngredientCategory['ingredients'] => {
      const filtered: IngredientCategory['ingredients'] = [];

      for (const ingredient of ingredients) {
        const filteredChildren = ingredient.children
          ? filterIngredientTree(ingredient.children, query)
          : [];
        const selfMatches = ingredient.name.toLowerCase().includes(query);

        if (selfMatches || filteredChildren.length > 0) {
          filtered.push({
            ...ingredient,
            children: filteredChildren.length > 0 ? filteredChildren : undefined,
          });
        }
      }

      return filtered;
    };

    if (!searchQuery.trim()) {
      return ingredientCategories;
    }

    const query = searchQuery.toLowerCase();
    return ingredientCategories
      .map((category) => ({
        ...category,
        ingredients: filterIngredientTree(category.ingredients, query),
      }))
      .filter((category) => category.ingredients.length > 0);
  }, [searchQuery, ingredientCategories]);

  const selectedIngredientIds = useMemo(() => new Set(selectedIngredients), [selectedIngredients]);
  const ingredientIdToCategoryId = useMemo(() => {
    const index = new Map<string, string>();
    const visitIngredients = (ingredients: IngredientCategory['ingredients'], categoryId: string) => {
      for (const ingredient of ingredients) {
        index.set(ingredient.id, categoryId);
        if (ingredient.children?.length) {
          visitIngredients(ingredient.children, categoryId);
        }
      }
    };

    for (const category of ingredientCategories) {
      visitIngredients(category.ingredients, category.id);
    }
    return index;
  }, [ingredientCategories]);

  const handleSelectIngredient = useCallback((ingredientId: string) => {
    setSelectedIngredients((prev) => {
      if (prev.includes(ingredientId)) {
        return prev.filter((id) => id !== ingredientId);
      } else {
        return [...prev, ingredientId];
      }
    });

    const categoryId = ingredientIdToCategoryId.get(ingredientId);
    if (categoryId) {
      setCategorySelectionVersion((prev) => ({
        ...prev,
        [categoryId]: (prev[categoryId] ?? 0) + 1,
      }));
    }
  }, [ingredientIdToCategoryId]);

  useEffect(() => {
    onSelectedIngredientsChange?.(selectedIngredients);
  }, [selectedIngredients, onSelectedIngredientsChange]);

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search ingredients..."
        />
      </View>

      {/* Ingredient Categories */}
      {ingredientsError ? (
        <View style={[styles.scrollContainer, styles.centerStateContainer, styles.scrollContent]}>
          <Text style={styles.stateErrorText}>Could not load ingredients.</Text>
          <Text style={styles.stateText}>{ingredientsError}</Text>
          <AppButton
            title="Retry"
            onPress={() => {
              void loadIngredients();
            }}
            style={styles.retryButton}
          />
        </View>
      ) : !hasCompletedInitialIngredientLoad ? (
        <View style={[styles.scrollContainer, styles.centerStateContainer, styles.scrollContent]}>
          <Text style={styles.stateText}>Loading ingredients...</Text>
        </View>
      ) : filteredCategories.length === 0 ? (
        <View style={[styles.scrollContainer, styles.centerStateContainer, styles.scrollContent]}>
          <Text style={styles.stateText}>No ingredients found.</Text>
        </View>
      ) : (
        <FlatList
          data={filteredCategories}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <IngredientCard
              category={item}
              selectedIngredientIds={selectedIngredientIds}
              categorySelectionVersion={categorySelectionVersion[item.id] ?? 0}
              onSelectIngredient={handleSelectIngredient}
            />
          )}
          style={styles.scrollContainer}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          initialNumToRender={6}
          maxToRenderPerBatch={8}
          windowSize={7}
          removeClippedSubviews
          keyboardShouldPersistTaps="handled"
        />
      )}

      {/* Back and Next Buttons */}
      <View style={styles.buttonContainer}>
        <AppButton
          title="Back"
          onPress={() => onNavigate?.('Home')}
          style={styles.buttonWidth}
        />
        <AppButton
          title="Next"
          playClickSound={false}
          onPress={() => {
            if (selectedIngredients.length === 0) {
              void uiSounds.playErrorClick();
              setShowAlert(true);
            } else {
              void uiSounds.playButtonClick();
              console.log('Selected ingredients:', selectedIngredients);
              onNavigate?.('Allergies');
            }
          }}
          style={styles.buttonWidth}
        />
      </View>

      {/* Alert Modal */}
      <AlertModal
        visible={showAlert}
        title="No Ingredients Selected"
        message="Please select at least one item to continue."
        icon={<Image source={require('../../assets/images/icons/warning.png')} style={styles.warningIcon} resizeMode="contain" />}
        onClose={() => setShowAlert(false)}
        onConfirm={() => setShowAlert(false)}
        confirmButtonText="Continue"
      />

      {/* Bottom Navigation */}
      <BottomNav
        activeTab={activeTab}
        onTabPress={setActiveTab}
        onNavigate={onNavigate}
        requireExitConfirmation
        exitConfirmationTitle="Are you sure you want to go?"
        exitConfirmationMessage="Once you leave this flow, you may need to start your cooking session again."
        exitConfirmationButtonText="Continue"
      />
    </View>
  );
};

export default IngredientSelectionScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.appBackground,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 12,
    backgroundColor: colors.appBackground,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 20,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.appBackground,
    justifyContent: 'center',
  },
  buttonWidth: {
    width: 150,
  },
  warningIcon: {
    width: 56,
    height: 56,
  },
  centerStateContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
    gap: 10,
  },
  stateText: {
    color: colors.bodyText,
    textAlign: 'center',
    fontSize: 14,
  },
  stateErrorText: {
    color: colors.warningsAndErrors,
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '600',
  },
  retryButton: {
    width: 120,
  },
});
