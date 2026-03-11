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
          onPress={() => onNavigate?.('Profile')}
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
            CookMate is your smart cooking companion. Powered by AI and connected to IoT sensors, it guides you through recipes, adjusts to your preferences, and makes every cooking moment easier and more interactive.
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

export default AboutScreen;