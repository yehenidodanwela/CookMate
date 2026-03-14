import React, { useEffect, useState, useMemo } from 'react';
import { Linking } from 'react-native';
import {
  View,
  FlatList,
  StyleSheet,
  Text,
} from 'react-native';
import AppButton from '../../components/common/AppButton';
import BottomNav from '../../components/common/BottomNav';
import SearchBar from '../../components/cooking/SearchBar';
import AllergyGroupCard from '../../components/cooking/AllergyGroupCard';
import { fetchAllAllergies, AllergyItem } from '../../services/api/index';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from '../../styles/colors';
import { uiSounds } from '../../services/audio/uiSounds';

interface AllergiesScreenProps {
  onNavigate?: (screen: string) => void;
  selectedAllergies?: string[];
  onSelectedAllergiesChange?: (allergies: string[]) => void;
}

const AllergiesScreen: React.FC<AllergiesScreenProps> = ({
  onNavigate,
  selectedAllergies: initialSelectedAllergies = [],
  onSelectedAllergiesChange,
}) => {
  const [activeTab, setActiveTab] = useState('Cooking');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAllergies, setSelectedAllergies] = useState<string[]>(initialSelectedAllergies);
  const [allergyList, setAllergyList] = useState<AllergyItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isNoneTag = (name: string) => {
    const normalized = name.trim().toLowerCase();
    return normalized === 'none' || normalized === 'non';
  };

  // Filter allergies based on search query
  useEffect(() => {
    // Always clear cache before loading allergies
    setLoading(true);
    setError(null);
    (async () => {
      await AsyncStorage.removeItem('allergyList');
      try {
        const data = await fetchAllAllergies();
        setAllergyList(Array.isArray(data) ? data.filter((item) => !isNoneTag(item.name)) : []);
        AsyncStorage.setItem('allergyList', JSON.stringify(data));
        setLoading(false);
      } catch (e) {
        setError('Failed to load allergies.');
        setLoading(false);
      }
    })();
  }, []);

  // Group allergies alphabetically for user-friendly display
  const filteredAllergies = useMemo(() => {
    const filter = (list: AllergyItem[]) => {
      if (!searchQuery.trim()) return list;
      const query = searchQuery.toLowerCase();
      return list.filter((item) => item.name.toLowerCase().includes(query));
    };
    // Group by first letter
    const grouped: { [letter: string]: AllergyItem[] } = {};
    filter(allergyList).forEach((item) => {
      const letter = item.name.charAt(0).toUpperCase();
      if (!grouped[letter]) grouped[letter] = [];
      grouped[letter].push(item);
    });
    // Sort groups alphabetically
    return Object.entries(grouped)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([letter, items]) => ({ group: letter, items }));
  }, [searchQuery, allergyList]);

  // Optimize allergy selection for instant update
  const handleSelectAllergy = (allergyId: string) => {
    setSelectedAllergies((prev) => {
      if (prev.includes(allergyId)) {
        uiSounds.playDeselectClick();
        return prev.filter((id) => id !== allergyId);
      } else {
        uiSounds.playSelectClick();
        return [...prev, allergyId];
      }
    });
  };

  useEffect(() => {
    setSelectedAllergies(initialSelectedAllergies);
  }, [initialSelectedAllergies]);

  useEffect(() => {
    onSelectedAllergiesChange?.(selectedAllergies);
  }, [selectedAllergies, onSelectedAllergiesChange]);

  const selectedAllergyIds = useMemo(() => new Set(selectedAllergies), [selectedAllergies]);

  return (
    <View style={styles.container}>
      {/* Heading */}
      <View style={styles.headingContainer}>
        <Text style={styles.heading}>Do you have any food allergies?</Text>
        <Text style={styles.subheading}>
          Tell us if you have any food allergies so we can personalize your recipes.
        </Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search allergies..."
        />
      </View>

      {/* Loading/Error/Allergy Groups */}
      {error ? (
        <View style={[styles.scrollContainer, styles.centerStateContainer, styles.scrollContent]}>
          <Text style={styles.stateErrorText}>Could not load allergies.</Text>
          <Text style={styles.stateText}>{error}</Text>
          <AppButton
            title="Retry"
            onPress={() => {
              setError(null);
              setLoading(true);
              (async () => {
                try {
                  const data = await fetchAllAllergies();
                  setAllergyList(Array.isArray(data) ? data.filter((item) => !isNoneTag(item.name)) : []);
                  AsyncStorage.setItem('allergyList', JSON.stringify(data));
                  setLoading(false);
                } catch (e) {
                  setError('Failed to load allergies.');
                  setLoading(false);
                }
              })();
            }}
            style={styles.buttonWidth}
          />
        </View>
      ) : loading && allergyList.length === 0 ? (
        <View style={[styles.scrollContainer, styles.centerStateContainer, styles.scrollContent]}>
          <Text style={[styles.stateText, { textAlign: 'center', fontSize: 14 }]}>Loading allergies...</Text>
        </View>
      ) : filteredAllergies.length === 0 && searchQuery.trim() ? (
        <View style={[styles.scrollContainer, styles.centerStateContainer, styles.scrollContent]}>
          <Text style={[styles.stateText, {fontWeight: 'bold', fontSize: 18}]}>No results found</Text>
          <Text style={[styles.stateText, {marginTop: 8}]}>We couldn’t find any items matching your search. Please try different keywords.</Text>
          <Text style={[styles.stateText, {marginTop: 12}]}>Want to see this item in the future? Contact us through our <Text style={{fontWeight: 'bold'}} onPress={() => Linking.openURL('https://cookmate.lk')}>website</Text>, or simply send feedback at the end of your cooking experience — we’ll do our best to add it and improve the app for you!</Text>
        </View>
      ) : (
        <FlatList
          data={filteredAllergies}
          keyExtractor={(item) => item.group}
          renderItem={({ item }) => (
            <AllergyGroupCard
              group={item.group}
              items={item.items}
              selectedAllergyIds={selectedAllergyIds}
              onSelectAllergy={handleSelectAllergy}
            />
          )}
          style={styles.scrollContainer}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Back and Next Buttons */}
      <View style={styles.buttonContainer}>
        <AppButton
          title="Back"
          onPress={() => onNavigate?.('IngredientSelection')}
          style={styles.buttonWidth}
        />
        <AppButton
          title={selectedAllergies.length > 0 ? 'Next' : 'Skip'}
          onPress={() => onNavigate?.('MealTypes')}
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

export default AllergiesScreen;

const styles = StyleSheet.create({
      stateText: {
        fontSize: 14,
        color: colors.bodyText,
        marginBottom: 8,
        textAlign: 'center',
      },
      stateErrorText: {
        fontSize: 14,
        color: colors.warningsAndErrors,
        marginBottom: 4,
        textAlign: 'center',
        fontWeight: '600',
      },
    centerStateContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 24,
    },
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
