import React, { useEffect, useState, useMemo } from 'react';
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
import { fetchAllAllergies, AllergyItem } from '../../services/api/index';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from '../../styles/colors';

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
    // Show screen immediately, load allergies in background
    let cacheLoaded = false;
    setLoading(true);
    setError(null);
    (async () => {
      try {
        const cached = await AsyncStorage.getItem('allergyList');
        if (cached) {
          setAllergyList(JSON.parse(cached));
          cacheLoaded = true;
        }
      } catch {}
      // Always fetch in background
      try {
        const data = await fetchAllAllergies();
        setAllergyList(Array.isArray(data) ? data.filter((item) => !isNoneTag(item.name)) : []);
        AsyncStorage.setItem('allergyList', JSON.stringify(data));
        setLoading(false);
      } catch (e) {
        setError('Failed to load allergies.');
        setLoading(false);
      }
      // If no cache, show loading indicator
      if (!cacheLoaded) {
        setLoading(true);
      } else {
        setLoading(false);
      }
    })();
  }, []);

  const filteredAllergies = useMemo(() => {
    if (!searchQuery.trim()) {
      return allergyList;
    }
    const query = searchQuery.toLowerCase();
    return allergyList.filter((item) =>
      item.name.toLowerCase().includes(query)
    );
  }, [searchQuery, allergyList]);

  // Optimize allergy selection for instant update
  const handleSelectAllergy = (allergyId: string) => {
    setSelectedAllergies((prev) => {
      if (prev.includes(allergyId)) {
        return prev.filter((id) => id !== allergyId);
      } else {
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

      {/* Loading/Error/Selection Card */}
      {error ? (
        <View style={[styles.scrollContainer, styles.centerStateContainer, styles.scrollContent]}>
          <Text style={styles.stateErrorText}>Could not load allergies.</Text>
          <Text style={styles.stateText}>{error}</Text>
          <AppButton
            title="Retry"
            onPress={() => {
              setError(null);
              setLoading(true);
              // re-run effect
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
          <Text style={[styles.stateText, { textAlign: 'center', fontSize: 18 }]}>Loading allergies...</Text>
        </View>
      ) : (
        <ScrollView
          style={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <SelectionCard
            title="Food Allergies"
            items={filteredAllergies}
            selectedItems={selectedAllergies}
            onSelectItem={handleSelectAllergy}
          />
        </ScrollView>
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
        fontSize: 18,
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
