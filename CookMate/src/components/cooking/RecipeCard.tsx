import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../../styles/colors';
import { spacing } from '../../styles/spacing';

type RecipeCardProps = {
  id: number;
  name: string;
  image: string;
  duration: string;
  onPress?: () => void;
};

const RecipeCard: React.FC<RecipeCardProps> = ({ id, name, image, duration, onPress }) => {
  const [isFavorite, setIsFavorite] = useState(false);

  const toggleFavorite = () => {
    setIsFavorite(!isFavorite);
  };

  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      <Image source={{ uri: image }} style={styles.image} />
      <Text style={styles.name} numberOfLines={2}>
        {name}
      </Text>
      <View style={styles.footer}>
        <Text style={styles.duration}>{duration}</Text>
        <TouchableOpacity onPress={toggleFavorite}>
          <MaterialCommunityIcons
            name={isFavorite ? 'heart' : 'heart-outline'}
            size={24}
            color={isFavorite ? colors.headings : colors.headings}
          />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.cardBackground,
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: spacing.md,
    elevation: 3,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    width: 165,
    height: 194,
  },
  image: {
    width: '100%',
    height: 129,
    backgroundColor: colors.tagsAndSearchBar,
  },
  name: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.headings,
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingBottom: spacing.sm,
  },
  duration: {
    fontSize: 12,
    color: colors.headings,
    fontWeight: '500',
  },
});

export default RecipeCard;
