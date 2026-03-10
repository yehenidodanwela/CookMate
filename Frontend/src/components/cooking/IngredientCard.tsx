import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import MaterialIcon from '@expo/vector-icons/MaterialCommunityIcons';
import { colors } from '../../styles/colors';
import { uiSounds } from '../../services/audio/uiSounds';

interface Ingredient {
  id: string;
  name: string;
}

interface Category {
  id: string;
  name: string;
  ingredients: Ingredient[];
}

interface IngredientCardProps {
  category: Category;
  selectedIngredients: string[];
  onSelectIngredient: (ingredientId: string) => void;
}

const IngredientCard: React.FC<IngredientCardProps> = ({
  category,
  selectedIngredients,
  onSelectIngredient,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleExpandPress = () => {
    void uiSounds.playExpandClick();
    setIsExpanded((prev) => !prev);
  };

  const handleIngredientPress = (ingredientId: string) => {
    const isRemoving = selectedIngredients.includes(ingredientId);
    if (isRemoving) {
      void uiSounds.playDeselectClick();
    } else {
      void uiSounds.playSelectClick();
    }
    onSelectIngredient(ingredientId);
  };

  const displayedIngredients = isExpanded
    ? category.ingredients
    : category.ingredients.slice(0, 10);

  return (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.cardHeader}>
        <Text style={styles.categoryTitle}>{category.name}</Text>
        <TouchableOpacity
          onPress={handleExpandPress}
          style={styles.expandButton}
        >
          <MaterialIcon
            name={isExpanded ? 'chevron-up' : 'chevron-down'}
            size={20}
            color={colors.headings}
          />
        </TouchableOpacity>
      </View>

      {/* Dividing Line */}
      <View style={styles.divider} />

      {/* Ingredients Container */}
      <View style={styles.ingredientsContainer}>
        {displayedIngredients.map((ingredient) => (
          <TouchableOpacity
            key={ingredient.id}
            onPress={() => handleIngredientPress(ingredient.id)}
            style={[
              styles.ingredientButton,
              selectedIngredients.includes(ingredient.id) && styles.ingredientButtonSelected,
            ]}
          >
            <Text
              style={[
                styles.ingredientText,
                selectedIngredients.includes(ingredient.id) && styles.ingredientTextSelected,
              ]}
            >
              {ingredient.name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

export default IngredientCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.cardBackground,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.secondaryBoarders,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  divider: {
    height: 1,
    backgroundColor: colors.secondaryBoarders,
    marginBottom: 12,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.headings,
  },
  expandButton: {
    padding: 4,
  },
  ingredientsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  ingredientButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: colors.tagsAndSearchBar,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.primaryBoarders,
  },
  ingredientButtonSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  ingredientText: {
    fontSize: 13,
    color: colors.headings,
    fontWeight: '500',
  },
  ingredientTextSelected: {
    color: colors.buttontext,
  },
});
