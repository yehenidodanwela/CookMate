import React, { useEffect, useState, useMemo } from 'react';
import { Linking } from 'react-native';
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
import { fetchAllMealTypes, MealTypeItem } from '../../services/api/index';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from '../../styles/colors';

interface MealTypesScreenProps {
  onNavigate?: (screen: string) => void;
  selectedMealTypes?: string[];
  onSelectedMealTypesChange?: (mealTypes: string[]) => void;
}

const MealTypesScreen: React.FC<MealTypesScreenProps> = ({
  onNavigate,
  selectedMealTypes: initialSelectedMealTypes = [],
  onSelectedMealTypesChange,
}) => {
  const [activeTab, setActiveTab] = useState('Cooking');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMealTypes, setSelectedMealTypes] = useState<string[]>(initialSelectedMealTypes);
  const [mealTypeList, setMealTypeList] = useState<MealTypeItem[]>([]);

  const isNoneTag = (name: string) => {
    const normalized = name.trim().toLowerCase();
    return normalized === 'none' || normalized === 'non';
  };

  // Filter meal types based on search query
  useEffect(() => {
    (async () => {
      await AsyncStorage.removeItem('mealTypeList');
      fetchAllMealTypes()
        .then((data) => {
          setMealTypeList(Array.isArray(data) ? data.filter((item) => !isNoneTag(item.name)) : []);
          AsyncStorage.setItem('mealTypeList', JSON.stringify(data));
        })
        .catch(() => {
          // fallback: keep previous mealTypeList
        });
    })();
  }, []);

  const filteredMealTypes = useMemo(() => {
    if (!searchQuery.trim()) {
      return mealTypeList;
    }
    const query = searchQuery.toLowerCase();
    return mealTypeList.filter((item) =>
      item.name.toLowerCase().includes(query)
    );
  }, [searchQuery, mealTypeList]);

  const handleSelectMealType = (mealTypeId: string) => {
    setSelectedMealTypes((prev) => {
      if (prev.includes(mealTypeId)) {
        return prev.filter((id) => id !== mealTypeId);
      } else {
        return [...prev, mealTypeId];
      }
    });
  };

  useEffect(() => {
    onSelectedMealTypesChange?.(selectedMealTypes);
  }, [selectedMealTypes, onSelectedMealTypesChange]);

  return (
    <View style={styles.container}>
      {/* Heading */}
      <View style={styles.headingContainer}>
        <Text style={styles.heading}>What type of meal are you planning to cook today?</Text>
        <Text style={styles.subheading}>
          Choose the meal type so we can show you the best recipes for right now.
        </Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search meal types..."
        />
      </View>

      {/* Selection Card */}
      {filteredMealTypes.length === 0 && searchQuery.trim() ? (
        <View style={[styles.scrollContainer, styles.centerStateContainer, styles.scrollContent]}>
          <Text style={[styles.stateText, {fontWeight: 'bold', fontSize: 18}]}>No results found</Text>
          <Text style={[styles.stateText, {marginTop: 8}]}>We couldn’t find any items matching your search. Please try different keywords.</Text>
          <Text style={[styles.stateText, {marginTop: 12}]}>Want to see this item in the future? Contact us through our <Text style={{fontWeight: 'bold'}} onPress={() => Linking.openURL('https://cookmate.lk')}>website</Text>, or simply send feedback at the end of your cooking experience — we’ll do our best to add it and improve the app for you!</Text>
        </View>
      ) : (
        <ScrollView
          style={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <SelectionCard
            title="Meal Types"
            items={filteredMealTypes}
            selectedItems={selectedMealTypes}
            onSelectItem={handleSelectMealType}
          />
        </ScrollView>
      )}

      {/* Back and Next Buttons */}
      <View style={styles.buttonContainer}>
        <AppButton
          title="Back"
          onPress={() => onNavigate?.('Allergies')}
          style={styles.buttonWidth}
        />
        <AppButton
          title={selectedMealTypes.length > 0 ? 'Next' : 'Skip'}
          onPress={() => onNavigate?.('DietPreferences')}
          style={styles.buttonWidth}
        />
      </View>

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

export default MealTypesScreen;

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
});
