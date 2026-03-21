import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors } from '../../styles/colors';

interface AllergyGroupCardProps {
  group: string;
  items: { id: string; name: string }[];
  selectedAllergyIds: Set<string>;
  onSelectAllergy: (id: string) => void;
}

const AllergyGroupCard: React.FC<AllergyGroupCardProps> = ({ group, items, selectedAllergyIds, onSelectAllergy }) => (
  <View style={styles.card}>
    <Text style={styles.cardTitle}>{group}</Text>
    <View style={styles.divider} />
    <View style={styles.itemsContainer}>
      {items.map((item) => (
        <TouchableOpacity
          key={item.id}
          onPress={() => onSelectAllergy(item.name)}
          style={[
            styles.itemButton,
            selectedAllergyIds.has(item.name) && styles.itemButtonSelected,
          ]}
        >
          <Text
            style={[
              styles.itemText,
              selectedAllergyIds.has(item.name) && styles.itemTextSelected,
            ]}
          >
            {item.name}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  </View>
);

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

export default AllergyGroupCard;
