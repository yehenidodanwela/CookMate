import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  Text,
  Image,
} from 'react-native';
import AppButton from '../../components/common/AppButton';
import BottomNav from '../../components/common/BottomNav';
import AlertModal from '../../components/common/AlertModal';
import SearchBar from '../../components/cooking/SearchBar';
import AllergyGroupCard from '../../components/cooking/AllergyGroupCard';
import { fetchAllAllergies, AllergyItem } from '../../services/api/index';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from '../../styles/colors';
import { uiSounds } from '../../services/audio/uiSounds';
import { Linking } from 'react-native';

type ProfileAllergiesScreenProps = {
  onNavigate?: (screen: string) => void;
  selectedAllergies?: string[];
  onSelectedAllergiesChange?: (allergies: string[]) => void;
};

const ProfileAllergiesScreen: React.FC<ProfileAllergiesScreenProps> = ({
  onNavigate,
  selectedAllergies: initialSelectedAllergies = [],
  onSelectedAllergiesChange,
}) => {
  const [activeTab, setActiveTab] = useState('Profile');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAllergies, setSelectedAllergies] = useState<string[]>(initialSelectedAllergies);
  const [allergyList, setAllergyList] = useState<AllergyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);

  const isNoneTag = (name: string) => {
    const normalized = name.trim().toLowerCase();
    return normalized === 'none' || normalized === 'non';
  };

  useEffect(() => {
    (async () => {
      let cachedList: AllergyItem[] = [];
      try {
        const cached = await AsyncStorage.getItem('allergyList');
        if (cached) {
          cachedList = JSON.parse(cached);
        }
      } catch {}
      setAllergyList(cachedList);
      fetchAllAllergies()
        .then((data) => {
          const filtered = Array.isArray(data) ? data.filter((item) => !isNoneTag(item.name)) : [];
          setAllergyList(filtered);
          AsyncStorage.setItem('allergyList', JSON.stringify(filtered));
          setError(null);
        })
        .catch((fetchError: unknown) => {
          console.error('fetchAllAllergies error:', fetchError);
          const message =
            fetchError instanceof Error
              ? fetchError.message
              : 'Failed to load allergies';
          setError(message);
        })
        .finally(() => {
          setLoading(false);
        });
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

  useEffect(() => {
    setSelectedAllergies(initialSelectedAllergies);
  }, [initialSelectedAllergies]);

  useEffect(() => {
    onSelectedAllergiesChange?.(selectedAllergies);
  }, [selectedAllergies, onSelectedAllergiesChange]);

  const handleSelectAllergy = (allergyId: string) => {
    setSelectedAllergies((prev) => {
      if (prev.includes(allergyId)) {
        uiSounds.playDeselectClick();
        return prev.filter((id) => id !== allergyId);
      }

      uiSounds.playSelectClick();
      return [...prev, allergyId];
    });
  };

  const selectedAllergyIds = useMemo(() => new Set(selectedAllergies), [selectedAllergies]);

  return (
    <View style={styles.container}>
      <View style={styles.headingContainer}>
        <Text style={styles.heading}>My Allergies</Text>
        <Text style={styles.subheading}>
          Update your allergies anytime. These choices will be preselected in your next cooking session.
        </Text>
      </View>

      <View style={styles.searchContainer}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search allergies..."
        />
      </View>

      {loading ? (
        <View style={[styles.scrollContainer, styles.centerStateContainer, styles.scrollContent]}>
          <Text style={[styles.stateText, { textAlign: 'center', fontSize: 14 }]}>Loading allergies...</Text>
        </View>
      ) : error ? (
        <View style={[styles.scrollContainer, styles.centerStateContainer, styles.scrollContent]}>
          <Text style={[styles.stateText, { fontWeight: 'bold', fontSize: 18 }]}>Unable to load allergies</Text>
          <Text style={[styles.stateText, { marginTop: 8 }]}>{error}</Text>
          <AppButton
            title="Retry"
            onPress={() => {
              setLoading(true);
              setError(null);
              setAllergyList([]);
              void (async () => {
                try {
                  const data = await fetchAllAllergies();
                  const filtered = Array.isArray(data) ? data.filter((item) => !isNoneTag(item.name)) : [];
                  setAllergyList(filtered);
                  await AsyncStorage.setItem('allergyList', JSON.stringify(filtered));
                  setError(null);
                } catch (fetchError: any) {
                  console.error('Retry fetchAllAllergies error:', fetchError);
                  setError(fetchError?.message ?? 'Failed to load allergies');
                } finally {
                  setLoading(false);
                }
              })();
            }}
            style={styles.retryButton}
          />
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

      <View style={styles.buttonContainer}>
        <AppButton
          title="Back"
          onPress={() => onNavigate?.('Profile')}
          style={styles.buttonWidth}
        />
        <AppButton
          title="Save"
          onPress={() => setShowSuccessAlert(true)}
          style={styles.buttonWidth}
        />
      </View>

      <AlertModal
        visible={showSuccessAlert}
        title="Allergies updated!"
        message="Your allergy updates are saved - we’ll keep your recipes safe for you."
        icon={(
          <Image
            source={require('../../assets/images/icons/Success.png')}
            style={styles.successIcon}
            resizeMode="contain"
          />
        )}
        onClose={() => setShowSuccessAlert(false)}
        onConfirm={() => {
          setShowSuccessAlert(false);
          onNavigate?.('Profile');
        }}
        confirmButtonText="Continue"
      />

      <BottomNav
        activeTab={activeTab}
        onTabPress={setActiveTab}
        onNavigate={onNavigate}
      />
    </View>
  );
};

export default ProfileAllergiesScreen;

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
  successIcon: {
    width: 68,
    height: 68,
  },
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
  retryButton: {
    marginTop: 16,
    width: 160,
    alignSelf: 'center',
  },
});
