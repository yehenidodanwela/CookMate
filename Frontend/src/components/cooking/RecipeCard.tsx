// Play button click sound
const playButtonClickSound = async () => {
  try {
    const { sound } = await Audio.Sound.createAsync(
      require('../../assets/audio/button-click.mp3')
    );
    await sound.playAsync();
    setTimeout(() => sound.unloadAsync(), 1000);
  } catch (e) { }
};
import { Audio } from 'expo-av';
// Play select sound
const playSelectSound = async () => {
  try {
    const { sound } = await Audio.Sound.createAsync(
      require('../../assets/audio/select.mp3')
    );
    await sound.playAsync();
    setTimeout(() => sound.unloadAsync(), 1000);
  } catch (e) { }
};

// Play remove sound
const playRemoveSound = async () => {
  try {
    const { sound } = await Audio.Sound.createAsync(
      require('../../assets/audio/remove.mp3')
    );
    await sound.playAsync();
    setTimeout(() => sound.unloadAsync(), 1000);
  } catch (e) { }
};
import React from 'react';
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
  id: number | string;
  name: string;
  image: string;
  duration: string;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  onPress?: () => void;
};

import { getRecipeImage } from '../../utils/imageMap';

const RecipeCard: React.FC<RecipeCardProps> = ({
  id,
  name,
  image,
  duration,
  isFavorite = false,
  onToggleFavorite,
  onPress,
}) => {

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={async () => {
        await playButtonClickSound();
        if (onPress) onPress();
      }}
    >
      <Image source={getRecipeImage(name)} style={styles.image} />
      <Text style={styles.name} numberOfLines={2}>
        {name}
      </Text>
      <View style={styles.footer}>
        <Text style={styles.duration}>{duration}</Text>
        <TouchableOpacity
          onPress={async () => {
            if (onToggleFavorite) {
              if (!isFavorite) {
                await playSelectSound();
              } else {
                await playRemoveSound();
              }
              onToggleFavorite();
            }
          }}
        >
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
<<<<<<< HEAD
    height: 215,
=======
    height: 220,
>>>>>>> main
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
