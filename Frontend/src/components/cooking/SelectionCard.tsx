import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { colors } from '../../styles/colors';
import { uiSounds } from '../../services/audio/uiSounds';

interface SelectionItem {
  id: string;
  name: string;
}

interface SelectionCardProps {
  title: string;
  items: SelectionItem[];
  selectedItems: string[];
  onSelectItem: (itemId: string) => void;
}

const SelectionCard: React.FC<SelectionCardProps> = ({
  title,
  items,
  selectedItems,
  onSelectItem,
}) => {
  const handleItemPress = (itemId: string) => {
    const isRemoving = selectedItems.includes(itemId);
    if (isRemoving) {
      void uiSounds.playDeselectClick();
    } else {
      void uiSounds.playSelectClick();
    }
    onSelectItem(itemId);
  };

  return (
    <View style={styles.card}>
      {/* Card Title */}
      <Text style={styles.cardTitle}>{title}</Text>

      {/* Dividing Line */}
      <View style={styles.divider} />

      {/* Items Container */}
      <View style={styles.itemsContainer}>
        {items.map((item) => (
          <TouchableOpacity
            key={item.id}
            onPress={() => handleItemPress(item.id)}
            style={[
              styles.itemButton,
              selectedItems.includes(item.id) && styles.itemButtonSelected,
            ]}
          >
            <Text
              style={[
                styles.itemText,
                selectedItems.includes(item.id) && styles.itemTextSelected,
              ]}
            >
              {item.name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

export default SelectionCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.cardBackground,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.secondaryBoarders,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.headings,
    marginBottom: 12,
  },
  divider: {
    height: 1,
    backgroundColor: colors.secondaryBoarders,
    marginBottom: 12,
  },
  itemsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  itemButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: colors.tagsAndSearchBar,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.primaryBoarders,
  },
  itemButtonSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  itemText: {
    fontSize: 13,
    color: colors.headings,
    fontWeight: '500',
  },
  itemTextSelected: {
    color: colors.buttontext,
  },
});
