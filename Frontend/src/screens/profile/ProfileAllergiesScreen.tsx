import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  Image,
} from 'react-native';
import AppButton from '../../components/common/AppButton';
import BottomNav from '../../components/common/BottomNav';
import AlertModal from '../../components/common/AlertModal';
import SearchBar from '../../components/cooking/SearchBar';
import SelectionCard from '../../components/cooking/SelectionCard';
import { fetchAllAllergies, AllergyItem } from '../../services/api/index';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from '../../styles/colors';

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
          setAllergyList(Array.isArray(data) ? data.filter((item) => !isNoneTag(item.name)) : []);
          AsyncStorage.setItem('allergyList', JSON.stringify(data));
          setError(null);
        })
        .catch(() => {
          setError('Failed to load allergies');
        });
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

  useEffect(() => {
    setSelectedAllergies(initialSelectedAllergies);
  }, [initialSelectedAllergies]);

  useEffect(() => {
    onSelectedAllergiesChange?.(selectedAllergies);
  }, [selectedAllergies, onSelectedAllergiesChange]);

  const handleSelectAllergy = (allergyId: string) => {
    setSelectedAllergies((prev) => {
      if (prev.includes(allergyId)) {
        return prev.filter((id) => id !== allergyId);
      }

      return [...prev, allergyId];
    });
  };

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
            source={require('../../assets/images/icons/success.png')}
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
});
