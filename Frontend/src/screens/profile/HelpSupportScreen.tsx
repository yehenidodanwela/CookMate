  // Play expand sound
  const playExpandSound = async () => {
    try {
      const { sound } = await Audio.Sound.createAsync(
        require('../../assets/audio/expand-click.mp3')
      );
      await sound.playAsync();
      setTimeout(() => sound.unloadAsync(), 1000);
    } catch (e) {}
  };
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

type HelpSupportScreenProps = {
  onNavigate?: (screen: string) => void;
};

type FaqItem = {
  id: number;
  question: string;
  answer: string;
};

const faqItems: FaqItem[] = [
  {
    id: 1,
    question: 'How does CookMate personalize my recipes?',
    answer:
      'CookMate uses AI to learn your allergies, preferences, and ingredients you have at home. Based on this, it recommends recipes that best match your needs.',
  },
  {
    id: 2,
    question: 'How do I connect the CookMate Smart Sensor?',
    answer:
      'Go to Profile, tap "Connect CookMate Smart Sensor", then follow the pairing instructions to connect your sensor over Bluetooth or Wi-Fi.',
  },
  {
    id: 3,
    question: 'How do I reset my password?',
    answer:
      'Use the Sign In screen and tap "Forgot Password". We will send a reset link to your registered email address.',
  },
  {
    id: 4,
    question: 'How do I update my allergies?',
    answer:
      'Go to Profile, open "Allergies", update your selections, and tap Save. Your future cooking sessions will use the latest allergy settings.',
  },
];

const HelpSupportScreen: React.FC<HelpSupportScreenProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState('Profile');
  const [expandedFaqId, setExpandedFaqId] = useState<number>(0);

  const handleToggleFaq = (id: number) => {
    setExpandedFaqId((prev) => (prev === id ? 0 : id));
  };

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

        <Text style={styles.title}>Help & Support</Text>
      </View>

      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Frequently Asked Questions</Text>

          {faqItems.map((item, index) => {
            const isExpanded = expandedFaqId === item.id;

            return (
              <View key={item.id}>
                <TouchableOpacity
                  style={styles.faqRow}
                  onPress={() => {
                    playExpandSound();
                    setTimeout(() => handleToggleFaq(item.id), 120);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={item.question}
                >
                  <Text style={styles.faqQuestion}>{`${item.id}. ${item.question}`}</Text>
                  <MaterialCommunityIcons
                    name={isExpanded ? 'chevron-up' : 'chevron-down'}
                    size={24}
                    color={colors.headings}
                  />
                </TouchableOpacity>

                {isExpanded && <Text style={styles.faqAnswer}>{item.answer}</Text>}

                {index < faqItems.length - 1 && <View style={styles.divider} />}
              </View>
            );
          })}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Contact Us</Text>

          <Text style={styles.contactLabel}>Email Support</Text>
          <Text style={styles.contactValue}>cookmate.lk@gmail.com</Text>

          <Text style={[styles.contactLabel, styles.contactSpacing]}>Website</Text>
          <Text style={styles.linkValue}
            onPress={() => Linking.openURL('https://cookmate.lk')}>cookmate.lk
          </Text>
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

export default HelpSupportScreen;

const styles = StyleSheet.create({
    linkValue: {
      textDecorationLine: 'underline',
      fontWeight: '600',
      fontSize: 16,
      marginLeft: 0,
      textAlign: 'left',
    },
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
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 16,
    gap: 16,
  },
  card: {
    backgroundColor: colors.cardBackground,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.secondaryBoarders,
    paddingHorizontal: 18,
    paddingVertical: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.headings,
    marginBottom: 12,
  },
  faqRow: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  faqQuestion: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: colors.bodyText,
    lineHeight: 24,
  },
  faqAnswer: {
    fontSize: 13,
    color: colors.bodyText,
    lineHeight: 22,
    marginBottom: 12,
    paddingRight: 6,
  },
  divider: {
    height: 1,
    backgroundColor: colors.primaryBoarders,
    marginBottom: 10,
  },
  contactLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.bodyText,
  },
  contactValue: {
    fontSize: 16,
    color: colors.bodyText,
    marginTop: 2,
  },
  contactSpacing: {
    marginTop: 18,
  },
});
