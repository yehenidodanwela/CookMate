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
import { fetchAllCuisineTypes, CuisineTypeItem } from '../../services/api/index';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from '../../styles/colors';

interface CuisineTypesScreenProps {
  onNavigate?: (screen: string) => void;
  selectedCuisineTypes?: string[];
  onSelectedCuisineTypesChange?: (cuisineTypes: string[]) => void;
}

const CuisineTypesScreen: React.FC<CuisineTypesScreenProps> = ({
  onNavigate,
  selectedCuisineTypes: initialSelectedCuisineTypes = [],
  onSelectedCuisineTypesChange,
}) => {
  const [activeTab, setActiveTab] = useState('Cooking');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCuisineTypes, setSelectedCuisineTypes] = useState<string[]>(initialSelectedCuisineTypes);
  const [cuisineTypeList, setCuisineTypeList] = useState<CuisineTypeItem[]>([]);

  const isNoneTag = (name: string) => {
    const normalized = name.trim().toLowerCase();
    return normalized === 'none' || normalized === 'non';
  };

  // Filter cuisine types based on search query
  useEffect(() => {
    (async () => {
      await AsyncStorage.removeItem('cuisineTypeList');
      fetchAllCuisineTypes()
        .then((data) => {
          setCuisineTypeList(Array.isArray(data) ? data.filter((item) => !isNoneTag(item.name)) : []);
          AsyncStorage.setItem('cuisineTypeList', JSON.stringify(data));
        })
        .catch(() => {
          // fallback: keep previous cuisineTypeList
        });
    })();
  }, []);

  const filteredCuisineTypes = useMemo(() => {
    if (!searchQuery.trim()) {
      return cuisineTypeList;
    }
    const query = searchQuery.toLowerCase();
    return cuisineTypeList.filter((item) =>
      item.name.toLowerCase().includes(query)
    );
  }, [searchQuery, cuisineTypeList]);

  const handleSelectCuisineType = (cuisineTypeId: string) => {
    setSelectedCuisineTypes((prev) => {
      if (prev.includes(cuisineTypeId)) {
        return prev.filter((id) => id !== cuisineTypeId);
      } else {
        return [...prev, cuisineTypeId];
      }
    });
  };

  useEffect(() => {
    onSelectedCuisineTypesChange?.(selectedCuisineTypes);
  }, [selectedCuisineTypes, onSelectedCuisineTypesChange]);

  return (
    <View style={styles.container}>
      {/* Heading */}
      <View style={styles.headingContainer}>
        <Text style={styles.heading}>What kind of cuisine are you in the mood for today?</Text>
        <Text style={styles.subheading}>
          Tell us which cuisines you’re craving today so we can personalize your recipes!
        </Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search cuisine types..."
        />
      </View>

      {/* Selection Card */}
      {filteredCuisineTypes.length === 0 && searchQuery.trim() ? (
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
            title="Cuisine Types"
            items={filteredCuisineTypes}
            selectedItems={selectedCuisineTypes}
            onSelectItem={handleSelectCuisineType}
          />
        </ScrollView>
      )}

      {/* Back and Next Buttons */}
      <View style={styles.buttonContainer}>
        <AppButton
          title="Back"
          onPress={() => onNavigate?.('DietPreferences')}
          style={styles.buttonWidth}
        />
        <AppButton
          title={selectedCuisineTypes.length > 0 ? 'Next' : 'Skip'}
          onPress={() => {
            console.log('All preferences selected:', {
              cuisineTypes: selectedCuisineTypes,
            });
            onNavigate?.('Servings');
          }}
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

export default CuisineTypesScreen;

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
