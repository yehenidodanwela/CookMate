import { Audio } from 'expo-av';
  // Play tap sound
  const playTapSound = async () => {
    try {
      const { sound } = await Audio.Sound.createAsync(
        require('../../assets/audio/tap.mp3')
      );
      await sound.playAsync();
      setTimeout(() => sound.unloadAsync(), 1000);
    } catch (e) {}
  };
import React from 'react';
import {
  View,
  Text,
  Image,
  Modal,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AppButton from '../common/AppButton';
import { colors } from '../../styles/colors';
import { spacing } from '../../styles/spacing';
import { buttonStyles } from '../../styles/buttonStyles';

interface Recipe {
  id: number;
  name: string;
  image: string;
  duration: string;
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
}

interface RecipeDetailsModalProps {
  visible: boolean;
  recipe: Recipe | null;
  onClose: () => void;
  onStartCooking?: (recipe: Recipe) => void;
}

const RecipeDetailsModal: React.FC<RecipeDetailsModalProps | { visible: boolean; recipe: any; onClose: () => void; onStartCooking?: (recipe: any) => void; }> = ({
  visible,
  recipe,
  onClose,
  onStartCooking,
}) => {
  if (!recipe) return null;

  const title = recipe.name || recipe.title || '';
  const duration = recipe.duration || `${recipe.cookTimeMinutes || 0} min`;
  const servings = String(recipe.servings || '1');
  const description = recipe.description || recipe.shortDescription || '';
  const image = recipe.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400';

  const formatIngredients = (list: any[]) => list ? list.map((i: any) => typeof i === 'string' ? i : `${i.quantity || ''} ${i.name || ''}`.trim()) : [];

  const haveIngredients = formatIngredients(recipe.haveIngredients || recipe.userIngredients);
  // Place AI's additional (missing) into the "need" section visually
  const needIngredients = formatIngredients(recipe.needIngredients || recipe.additionalIngredients);
  // In AI format we map additional to need, so additional is empty. Otherwise legacy.
  const additionalIngredients = recipe.title ? [] : formatIngredients(recipe.additionalIngredients);

  const nutrition = {
    calories: recipe.nutrition?.calories !== undefined ? String(recipe.nutrition.calories) : '0',
    protein: recipe.nutrition?.protein || '0g',
    carbs: recipe.nutrition?.carbs || '0g',
    fat: recipe.nutrition?.fat || '0g',
  };

  return (
    <Modal visible={visible} animationType="fade" transparent={true}>
      <View style={styles.overlay}>
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <Text style={styles.recipeName} numberOfLines={1}>{title}</Text>
            <TouchableOpacity
              onPress={() => {
                playTapSound();
                setTimeout(onClose, 120);
              }}
              style={styles.closeButton}
            >
              <MaterialCommunityIcons
                name="close"
                size={28}
                color={colors.headings}
              />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.scrollContainer}
            showsVerticalScrollIndicator={true}
            scrollEnabled={true}
          >
            <View style={styles.scrollContent}>
              <View style={styles.imageContainer}>
                <Image source={{ uri: image }} style={styles.image} />
                <View style={styles.imageBadge}>
                  <Text style={styles.badgeText}>{duration}</Text>
                </View>
                <View style={styles.servingsBadge}>
                  <Text style={styles.badgeText}>{servings} Servings</Text>
                </View>
              </View>

              <Text style={styles.sectionTitle}>Description</Text>
              <Text style={styles.descriptionText}>{description}</Text>

              <Text style={styles.sectionTitle}>Ingredients</Text>
              {haveIngredients.length > 0 && (
                <View style={styles.ingredientSection}>
                  <Text style={styles.ingredientSubtitle}>
                    You have these:
                  </Text>
                  {haveIngredients.map((ingredient: string, index: number) => (
                    <Text key={index} style={styles.ingredientItem}>
                      • {ingredient}
                    </Text>
                  ))}
                </View>
              )}

              {needIngredients.length > 0 && (
                <View style={styles.ingredientSection}>
                  <Text style={styles.ingredientSubtitle}>
                    You need to get:
                  </Text>
                  {needIngredients.map((ingredient: string, index: number) => (
                    <Text key={index} style={styles.ingredientItem}>
                      • {ingredient}
                    </Text>
                  ))}
                </View>
              )}

              {additionalIngredients.length > 0 && (
                <View style={styles.ingredientSection}>
                  <Text style={styles.ingredientSubtitle}>
                    Additional options:
                  </Text>
                  {additionalIngredients.map((ingredient: string, index: number) => (
                    <Text key={index} style={styles.ingredientItem}>
                      • {ingredient}
                    </Text>
                  ))}
                </View>
              )}

              <Text style={styles.sectionTitle}>Nutritional Information</Text>
              <View style={styles.nutritionGrid}>
                <View style={styles.nutritionItem}>
                  <Text style={styles.nutritionLabel}>Calories</Text>
                  <Text style={styles.nutritionValue}>{nutrition.calories}</Text>
                </View>
                <View style={styles.nutritionItem}>
                  <Text style={styles.nutritionLabel}>Protein</Text>
                  <Text style={styles.nutritionValue}>{nutrition.protein}</Text>
                </View>
                <View style={styles.nutritionItem}>
                  <Text style={styles.nutritionLabel}>Carbs</Text>
                  <Text style={styles.nutritionValue}>{nutrition.carbs}</Text>
                </View>
                <View style={styles.nutritionItem}>
                  <Text style={styles.nutritionLabel}>Fat</Text>
                  <Text style={styles.nutritionValue}>{nutrition.fat}</Text>
                </View>
              </View>

              <AppButton
                title="Start Cooking"
                onPress={() => {
                  if (onStartCooking && recipe) {
                    onStartCooking(recipe);
                  }
                }}
                style={[buttonStyles.button, styles.startCookingButton]}
              />
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
  },
  modalContent: {
    width: '100%',
    height: '90%',
    backgroundColor: colors.appBackground,
    borderRadius: 20,
    overflow: 'hidden',
    flexDirection: 'column',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.cardBackground,
    minHeight: 60,
  },
  recipeName: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.headings,
    flex: 1,
  },
  closeButton: {
    padding: spacing.sm,
    marginLeft: spacing.md,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  imageContainer: {
    position: 'relative',
    marginBottom: spacing.md,
  },
  image: {
    width: '100%',
    height: 180,
    borderRadius: 12,
    backgroundColor: colors.tagsAndSearchBar,
  },
  imageBadge: {
    position: 'absolute',
    bottom: spacing.sm,
    left: spacing.sm,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 8,
  },
  servingsBadge: {
    position: 'absolute',
    bottom: spacing.sm,
    right: spacing.sm,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 8,
  },
  badgeText: {
    color: colors.buttontext,
    fontSize: 12,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.headings,
    marginTop: spacing.sm,
    marginBottom: spacing.sm,
  },
  descriptionText: {
    fontSize: 14,
    color: colors.bodyText,
    lineHeight: 20,
  },
  ingredientSection: {
    marginBottom: spacing.md,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.primaryBoarders,
  },
  ingredientSubtitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.headings,
    marginBottom: spacing.sm,
  },
  ingredientItem: {
    fontSize: 13,
    color: colors.bodyText,
    marginBottom: spacing.xs,
    lineHeight: 18,
  },
  nutritionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  nutritionItem: {
    width: '48%',
    backgroundColor: colors.cardBackground,
    padding: spacing.md,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  nutritionLabel: {
    fontSize: 12,
    color: colors.placeholdersAndMutedText,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  nutritionValue: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.headings,
  },
  startCookingButton: {
    backgroundColor: colors.primary,
    alignSelf: 'center',
    width: 200,
    marginVertical: spacing.lg,
  },
});

export default RecipeDetailsModal;
