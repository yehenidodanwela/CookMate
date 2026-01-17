import React, { useState, useMemo } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Text,
} from 'react-native';
import AppButton from '../../components/common/AppButton';
import BottomNav from '../../components/common/BottomNav';
import SearchBar from '../../components/cooking/SearchBar';
import SelectionCard from '../../components/cooking/SelectionCard';
import selectionsData from '../../data/selectionsData.json';
import { colors } from '../../styles/colors';

interface DietPreferencesScreenProps {
  onNavigate?: (screen: string) => void;
}

const DietPreferencesScreen: React.FC<DietPreferencesScreenProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState('Cooking');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDietPreferences, setSelectedDietPreferences] = useState<string[]>([]);

  // Filter diet preferences based on search query
  const filteredDietPreferences = useMemo(() => {
    if (!searchQuery.trim()) {
      return selectionsData.dietPreferences;
    }

    const query = searchQuery.toLowerCase();
    return selectionsData.dietPreferences.filter((item) =>
      item.name.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  const handleSelectDietPreference = (dietPreferenceId: string) => {
    setSelectedDietPreferences((prev) => {
      if (prev.includes(dietPreferenceId)) {
        return prev.filter((id) => id !== dietPreferenceId);
      } else {
        return [...prev, dietPreferenceId];
      }
    });
  };

  return (
    <View style={styles.container}>
      {/* Heading */}
      <View style={styles.headingContainer}>
        <Text style={styles.heading}>Do you follow any specific diet?</Text>
        <Text style={styles.subheading}>
          Tell us your diet preferences so we can suggest recipes that fit your style.
        </Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search diet preferences..."
        />
      </View>

      {/* Selection Card */}
      <ScrollView
        style={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <SelectionCard
          title="Diet Preferences"
          items={filteredDietPreferences}
          selectedItems={selectedDietPreferences}
          onSelectItem={handleSelectDietPreference}
        />
      </ScrollView>

      {/* Back and Next Buttons */}
      <View style={styles.buttonContainer}>
        <AppButton
          title="Back"
          onPress={() => onNavigate?.('MealTypes')}
          style={styles.buttonWidth}
        />
        <AppButton
          title="Next"
          onPress={() => onNavigate?.('CuisineTypes')}
          style={styles.buttonWidth}
        />
      </View>

      {/* Bottom Navigation */}
      <BottomNav activeTab={activeTab} onTabPress={setActiveTab} onNavigate={onNavigate} />
    </View>
  );
};

export default DietPreferencesScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.appBackground,
  },
  headingContainer: {
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 12,
  },
  heading: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.headings,
    marginBottom: 8,
  },
  subheading: {
    fontSize: 14,
    fontWeight: '400',
    color: colors.bodyText,
    lineHeight: 20,
  },
  searchContainer: {
    paddingHorizontal: 16,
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
});
