import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Dimensions,
  Text,
  Image,
} from 'react-native';
import AppButton from '../../components/common/AppButton';
import AlertModal from '../../components/common/AlertModal';
import BottomNav from '../../components/common/BottomNav';
import SearchBar from '../../components/cooking/SearchBar';
import IngredientCard from '../../components/cooking/IngredientCard';
import ingredientsData from '../../data/ingredientsData.json';
import { colors } from '../../styles/colors';
import { uiSounds } from '../../services/audio/uiSounds';

const { width } = Dimensions.get('window');

interface IngredientSelectionScreenProps {
  onNavigate?: (screen: string) => void;
  selectedIngredients?: string[];
  onSelectedIngredientsChange?: (ingredients: string[]) => void;
}

const IngredientSelectionScreen: React.FC<IngredientSelectionScreenProps> = ({
  onNavigate,
  selectedIngredients: initialSelectedIngredients = [],
  onSelectedIngredientsChange,
}) => {
  const [activeTab, setActiveTab] = useState('Cooking');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>(initialSelectedIngredients);
  const [showAlert, setShowAlert] = useState(false);

  // Filter ingredients based on search query
  const filteredCategories = useMemo(() => {
    if (!searchQuery.trim()) {
      return ingredientsData.categories;
    }

    const query = searchQuery.toLowerCase();
    return ingredientsData.categories
      .map((category: any) => ({
        ...category,
        ingredients: category.ingredients.filter((ingredient: any) =>
          ingredient.name.toLowerCase().includes(query)
        ),
      }))
      .filter((category: any) => category.ingredients.length > 0);
  }, [searchQuery]);

  const handleSelectIngredient = (ingredientId: string) => {
    setSelectedIngredients((prev) => {
      if (prev.includes(ingredientId)) {
        return prev.filter((id) => id !== ingredientId);
      } else {
        return [...prev, ingredientId];
      }
    });
  };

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
      <ScrollView
        style={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {filteredCategories.map((category: any) => (
          <IngredientCard
            key={category.id}
            category={category}
            selectedIngredients={selectedIngredients}
            onSelectIngredient={handleSelectIngredient}
          />
        ))}
      </ScrollView>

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
          onPress={async () => {
            if (selectedIngredients.length === 0) {
              await uiSounds.playErrorClick();
              setShowAlert(true);
            } else {
              await uiSounds.playButtonClick();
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
});
