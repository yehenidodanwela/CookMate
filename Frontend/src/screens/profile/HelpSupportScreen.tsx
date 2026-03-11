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
      'CookMate uses AI to learn your allergies, preferences, and ingredients you have at home.',
  },
  {
    id: 2,
    question: 'How do I connect the CookMate Smart Sensor?',
    answer:
      'Go to Profile, tap "Connect CookMate Smart Sensor", then follow the pairing instructions.',
  },
  {
    id: 3,
    question: 'How do I reset my password?',
    answer:
      'Use the Sign In screen and tap "Forgot Password".',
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
          onPress={() => onNavigate?.('Profile')}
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

          {faqItems.map((item) => {
            const isExpanded = expandedFaqId === item.id;

            return (
              <View key={item.id}>
                <TouchableOpacity
                  style={styles.faqRow}
                  onPress={() => handleToggleFaq(item.id)}
                >
                  <Text style={styles.faqQuestion}>{item.question}</Text>
                </TouchableOpacity>

                {isExpanded && <Text style={styles.faqAnswer}>{item.answer}</Text>}
              </View>
            );
          })}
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