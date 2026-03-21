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
import { Linking } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import BottomNav from '../../components/common/BottomNav';
import { colors } from '../../styles/colors';

type AboutScreenProps = {
  onNavigate?: (screen: string) => void;
};

const AboutScreen: React.FC<AboutScreenProps> = ({ onNavigate }) => {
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

        <Text style={styles.title}>About</Text>
      </View>

      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <Text style={styles.cardTitle}>What is CookMate?</Text>
          <Text style={styles.bodyText}>
            CookMate is your smart cooking companion. Powered by AI and connected to IoT sensors, it guides you through recipes, adjusts to your preferences, and makes every cooking moment easier and more interactive. Whether you&apos;re a beginner or a home chef, CookMate is here to help you cook with confidence.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>What We Provide?</Text>
          <Text style={styles.bulletText}>• AI-Powered Personalized Recipes</Text>
          <Text style={styles.bulletText}>• Smart Cooking Guidance</Text>
          <Text style={styles.bulletText}>• IoT Sensor Integration</Text>
          <Text style={styles.bulletText}>• Allergy & Diet Customization</Text>
          <Text style={styles.bulletText}>• Meal Type & Cuisine Filters</Text>
          <Text style={styles.bulletText}>• User-Friendly, Interactive UI</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Technical Details</Text>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Developed By</Text>
            <Text style={styles.detailValue}>CookMate Team</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Location</Text>
            <Text style={styles.detailValue}>Global</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Website</Text>
            <Text style={styles.linkValue}
              onPress={() => Linking.openURL('https://cookmate.lk')}>
              cookmate.lk
            </Text>
          </View>
        </View>
      </ScrollView>

      <BottomNav
        activeTab={activeTab}
        onTabPress={setActiveTab}
        onNavigate={onNavigate}
      />
    </View>
  );
};

export default AboutScreen;

const styles = StyleSheet.create({
    linkValue: {
      textDecorationLine: 'underline',
      fontWeight: '600',
      fontSize: 16,
      marginLeft: 8,
    },
  container: {
    flex: 1,
    backgroundColor: colors.appBackground,
  },
  header: {
    paddingTop: 52,
    paddingHorizontal: 22,
    marginBottom: 18,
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
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 16,
  },
  card: {
    backgroundColor: colors.cardBackground,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.secondaryBoarders,
    paddingHorizontal: 22,
    paddingVertical: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.headings,
    marginBottom: 8,
  },
  bodyText: {
    fontSize: 15,
    lineHeight: 24,
    color: colors.bodyText,
  },
  bulletText: {
    fontSize: 15,
    lineHeight: 28,
    color: colors.bodyText,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 18,
  },
  detailLabel: {
    fontSize: 16,
    color: colors.bodyText,
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 16,
    color: colors.bodyText,
  },
});
