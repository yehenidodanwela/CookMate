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
  ScrollView,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import BottomNav from '../../components/common/BottomNav';
import { colors } from '../../styles/colors';

type TermsConditionsScreenProps = {
  onNavigate?: (screen: string) => void;
};

const TermsConditionsScreen: React.FC<TermsConditionsScreenProps> = ({ onNavigate }) => {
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

        <Text style={styles.title}>Terms & Conditions</Text>
      </View>

      <View style={styles.cardContainer}>
        <ScrollView
          style={styles.cardScroll}
          contentContainerStyle={styles.cardContent}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.updatedText}>Last Updated: [Date]</Text>

          <Text style={styles.bodyText}>
            Welcome to CookMate. By using our mobile application, you agree to the following Terms & Conditions. Please read them carefully.
          </Text>

          <Text style={styles.sectionTitle}>1. Acceptance of Terms</Text>
          <Text style={styles.bodyText}>
            By downloading, accessing, or using CookMate, you agree to comply with these Terms & Conditions. If you do not agree, please stop using the app.
          </Text>

          <Text style={styles.sectionTitle}>2. Use of the App</Text>
          <Text style={styles.bulletText}>• CookMate provides AI-powered cooking assistance, personalized recipes, and optional IoT integration.</Text>
          <Text style={styles.bulletText}>• You agree to use the app only for lawful purposes and in accordance with these terms.</Text>
          <Text style={styles.bulletText}>• You must not misuse the app, interfere with its functionality, or attempt unauthorized access.</Text>

          <Text style={styles.sectionTitle}>3. Account & Security</Text>
          <Text style={styles.bulletText}>• You are responsible for maintaining the confidentiality of your account login details.</Text>
          <Text style={styles.bulletText}>• You are responsible for all activities that occur under your account.</Text>
          <Text style={styles.bulletText}>• You must notify us immediately if you suspect unauthorized account activity.</Text>

          <Text style={styles.sectionTitle}>4. Privacy</Text>
          <Text style={styles.bodyText}>
            CookMate may collect and process data such as profile details, saved preferences, and usage data to improve your cooking experience.
          </Text>

          <Text style={styles.sectionTitle}>5. Changes to Terms</Text>
          <Text style={styles.bodyText}>
            We may update these Terms & Conditions from time to time. Continued use of the app after updates means you accept the revised terms.
          </Text>
        </ScrollView>
      </View>

      <BottomNav
        activeTab={activeTab}
        onTabPress={setActiveTab}
        onNavigate={onNavigate}
      />
    </View>
  );
};

export default TermsConditionsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.appBackground,
  },
  header: {
    paddingTop: 52,
    paddingHorizontal: 22,
    marginBottom: 22,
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
  cardContainer: {
    flex: 1,
    marginHorizontal: 24,
    marginBottom: 10,
    borderRadius: 20,
    backgroundColor: colors.cardBackground,
    borderWidth: 1,
    borderColor: colors.secondaryBoarders,
    overflow: 'hidden',
  },
  cardScroll: {
    flex: 1,
  },
  cardContent: {
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 24,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.headings,
    marginBottom: 6,
  },
  updatedText: {
    fontSize: 14,
    color: colors.bodyText,
    marginBottom: 18,
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 14,
    color: colors.headings,
    fontWeight: '700',
    marginTop: 14,
    marginBottom: 6,
  },
  bodyText: {
    fontSize: 13,
    lineHeight: 22,
    color: colors.bodyText,
  },
  bulletText: {
    fontSize: 13,
    lineHeight: 22,
    color: colors.bodyText,
    marginBottom: 2,
  },
});
