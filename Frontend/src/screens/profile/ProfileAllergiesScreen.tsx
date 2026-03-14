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
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from '../../styles/colors';
import api from '../../services/api';

type AllergyItem = {
  id: string;
  name: string;
};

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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);
  const [saveError, setSaveError] = useState('');

  const isNoneTag = (name: string) => {
    const normalized = name.trim().toLowerCase();
    return normalized === 'none' || normalized === 'non';
  };

  useEffect(() => {
    (async () => {
      // Load from cache first
      try {
        const cached = await AsyncStorage.getItem('allergyList');
        if (cached) {
          setAllergyList(JSON.parse(cached));
        }
      } catch {}

      // TODO: Replace with real API call when teammate adds fetchAllAllergies
      // fetchAllAllergies().then((data) => { ... })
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

  const handleSave = async () => {
    setLoading(true);
    setSaveError('');
    try {
      const idToken = await AsyncStorage.getItem('idToken');
      await api.put(
        '/api/auth/allergies',
        { allergies: selectedAllergies },
        { headers: { Authorization: `Bearer ${idToken}` } }
      );
      setShowSuccessAlert(true);
    } catch (err: any) {
      const message = err.response?.data?.message;
      if (message) {
        setSaveError(message);
      } else if (!err.response) {
        setSaveError('No internet connection. Please check your connection.');
      } else {
        setSaveError('Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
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

      {!!saveError && (
        <Text style={styles.errorText}>{saveError}</Text>
      )}

      <View style={styles.buttonContainer}>
        <AppButton
          title="Back"
          onPress={() => onNavigate?.('Profile')}
          style={styles.buttonWidth}
        />
        <AppButton
          title={loading ? 'Saving...' : 'Save'}
          onPress={handleSave}
          style={styles.buttonWidth}
          disabled={loading}
        />
      </View>

      <AlertModal
        visible={showSuccessAlert}
        title="Allergies updated!"
        message="Your allergy updates are saved - we'll keep your recipes safe for you."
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
  errorText: {
    color: '#E3342F',
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 8,
    paddingHorizontal: 16,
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