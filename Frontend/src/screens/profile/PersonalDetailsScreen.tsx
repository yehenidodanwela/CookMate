import { Audio } from 'expo-av';
  // Play tap sound
  const playTapSound = async () => {
    try {
      const { sound } = await Audio.Sound.createAsync(
        require('../../assets/audio/tap.mp3')
      );
      await sound.playAsync();
      setTimeout(() => sound.unloadAsync(), 1000);
    } catch (e) {}
  };
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import BottomNav from '../../components/common/BottomNav';
import { colors } from '../../styles/colors';

type PersonalDetails = {
  name: string;
  email: string;
};

type PersonalDetailsScreenProps = {
  onNavigate?: (screen: string, data?: any) => void;
  personalDetails: PersonalDetails;
};

const PersonalDetailsScreen: React.FC<PersonalDetailsScreenProps> = ({
  onNavigate,
  personalDetails,
}) => {
  const [activeTab, setActiveTab] = useState('Profile');

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => {
            playTapSound();
            setTimeout(() => onNavigate?.('Profile'), 120);
          }}
          accessibilityRole="button"
          accessibilityLabel="Go back to profile"
        >
          <MaterialCommunityIcons name="chevron-left" size={30} color={colors.headings} />
        </TouchableOpacity>

        <Text style={styles.title}>Personal Details</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.detailsCard}>
          <View>
            <Text style={styles.nameText}>{personalDetails.name}</Text>
            <Text style={styles.emailText}>{personalDetails.email}</Text>
          </View>

          <TouchableOpacity
            onPress={() => {
              playTapSound();
              setTimeout(() => onNavigate?.('EditPersonalDetails'), 120);
            }}
            accessibilityRole="button"
            accessibilityLabel="Edit personal details"
          >
            <Image
              source={require('../../assets/images/icons/editicon.png')}
              style={styles.editIcon}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>
      </View>

      <BottomNav
        activeTab={activeTab}
        onTabPress={setActiveTab}
        onNavigate={onNavigate}
      />
    </View>
  );
};

export default PersonalDetailsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.appBackground,
  },
  header: {
    paddingTop: 52,
    paddingHorizontal: 22,
    marginBottom: 20,
    position: 'relative',
  },
  backButton: {
    position: 'absolute',
    left: 18,
    top: 46,
    zIndex: 1,
    marginTop: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.headings,
    textAlign: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  detailsCard: {
    backgroundColor: colors.cardBackground,
    borderWidth: 1,
    borderColor: colors.secondaryBoarders,
    borderRadius: 18,
    minHeight: 86,
    paddingHorizontal: 22,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
  },
  nameText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.headings,
  },
  emailText: {
    marginTop: 4,
    fontSize: 12,
    color: colors.bodyText,
  },
  editIcon: {
    width: 18,
    height: 18,
  },
});
