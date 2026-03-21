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
  children?: Ingredient[];
}

interface Category {
  id: string;
  name: string;
  ingredients: Ingredient[];
}

interface IngredientCardProps {
  category: Category;
  selectedIngredientIds: Set<string>;
  categorySelectionVersion: number;
  onSelectIngredient: (ingredientId: string) => void;
}

const IngredientCard: React.FC<IngredientCardProps> = ({
  category,
  selectedIngredientIds,
  onSelectIngredient,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [expandedParentIds, setExpandedParentIds] = useState<Set<string>>(new Set());

  const handleExpandPress = () => {
    void uiSounds.playExpandClick();
    setIsExpanded((prev) => !prev);
  };

  const handleIngredientPress = (ingredientId: string) => {
    const isRemoving = selectedIngredientIds.has(ingredientId);
    if (isRemoving) {
      void uiSounds.playDeselectClick();
    } else {
      void uiSounds.playSelectClick();
    }
    onSelectIngredient(ingredientId);
  };

  const handleParentPress = (ingredientId: string) => {
    void uiSounds.playExpandClick();
    setExpandedParentIds((prev) => {
      const next = new Set(prev);
      if (next.has(ingredientId)) {
        next.delete(ingredientId);
      } else {
        next.add(ingredientId);
      }
      return next;
    });
  };

  const chunkIntoRows = (items: Ingredient[]): Ingredient[][] => {
    const rows: Ingredient[][] = [];
    for (let i = 0; i < items.length; i += 2) {
      rows.push(items.slice(i, i + 2));
    }
    return rows;
  };

  const renderIngredientNode = (ingredient: Ingredient, level = 0): React.ReactNode => {
    const hasChildren = Boolean(ingredient.children && ingredient.children.length > 0);
    const isParentExpanded = expandedParentIds.has(ingredient.id);
    const isSelected = selectedIngredientIds.has(ingredient.id);

    if (!hasChildren) {
      return (
        <TouchableOpacity
          key={ingredient.id}
          onPress={() => handleIngredientPress(ingredient.id)}
          style={[
            styles.ingredientButton,
            level === 0 && styles.topLevelIngredientButton,
            level > 0 && styles.childIngredientButton,
            selectedIngredientIds.has(ingredient.id) && styles.ingredientButtonSelected,
          ]}
        >
          <Text
            style={[
              styles.ingredientText,
              selectedIngredientIds.has(ingredient.id) && styles.ingredientTextSelected,
            ]}
          >
            {ingredient.name}
          </Text>
        </TouchableOpacity>
      );
    }

    return (
      <View key={ingredient.id} style={styles.parentIngredientContainer}>
        <View
          style={[
            styles.parentIngredientButton,
            level === 0 && styles.topLevelParentIngredientButton,
            level > 0 && styles.childParentIngredientButton,
            isSelected && styles.ingredientButtonSelected,
          ]}
        >
          <TouchableOpacity
            onPress={() => handleIngredientPress(ingredient.id)}
            style={styles.parentLabelButton}
          >
            <Text style={[styles.parentIngredientText, isSelected && styles.ingredientTextSelected]}>
              {ingredient.name}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => handleParentPress(ingredient.id)}
            style={styles.parentExpandButton}
          >
            <MaterialIcon
              name={isParentExpanded ? 'chevron-down' : 'chevron-right'}
              size={16}
              color={isSelected ? colors.buttontext : colors.headings}
            />
          </TouchableOpacity>
        </View>

        {isParentExpanded && ingredient.children && ingredient.children.length > 0 ? (
          <View style={styles.childIngredientsContainer}>
            {ingredient.children.map((child) => renderIngredientNode(child, level + 1))}
          </View>
        ) : null}
      </View>
    );
  };

  const displayedIngredients = isExpanded
    ? category.ingredients
    : category.ingredients.slice(0, 10);
  const topLevelRows = chunkIntoRows(displayedIngredients);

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
        {topLevelRows.map((row, rowIndex) => (
          <View key={`${category.id}-row-${rowIndex}`} style={styles.topLevelRow}>
            {row.map((ingredient) => (
              <View key={ingredient.id} style={styles.topLevelColumn}>
                {renderIngredientNode(ingredient)}
              </View>
            ))}
            {row.length === 1 ? <View style={styles.topLevelColumn} /> : null}
          </View>
        ))}
      </View>
    </View>
  );
};

export default React.memo(IngredientCard, (prevProps, nextProps) => {
  return (
    prevProps.category === nextProps.category &&
    prevProps.categorySelectionVersion === nextProps.categorySelectionVersion &&
    prevProps.onSelectIngredient === nextProps.onSelectIngredient
  );
});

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
    flexDirection: 'column',
    gap: 10,
  },
  topLevelRow: {
    flexDirection: 'row',
    gap: 10,
  },
  topLevelColumn: {
    flex: 1,
  },
  parentIngredientContainer: {
    gap: 8,
  },
  parentIngredientButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: colors.tagsAndSearchBar,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.primaryBoarders,
    alignSelf: 'flex-start',
  },
  parentLabelButton: {
    flex: 1,
    paddingVertical: 6,
    paddingRight: 8,
  },
  parentExpandButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topLevelParentIngredientButton: {
    alignSelf: 'stretch',
    minHeight: 38,
  },
  childParentIngredientButton: {
    marginLeft: 14,
  },
  parentIngredientText: {
    fontSize: 13,
    color: colors.headings,
    fontWeight: '600',
  },
  childIngredientsContainer: {
    gap: 8,
  },
  ingredientButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: colors.tagsAndSearchBar,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.primaryBoarders,
    alignSelf: 'flex-start',
  },
  topLevelIngredientButton: {
    alignSelf: 'stretch',
    minHeight: 34,
  },
  childIngredientButton: {
    marginLeft: 28,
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
