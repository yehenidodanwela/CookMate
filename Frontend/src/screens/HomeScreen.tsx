import React, { useState, useEffect, useRef } from 'react';
import { voiceService } from '../services/voice';
import { View, Animated, Image, StyleSheet, Dimensions } from 'react-native';
import AppButton from '../components/common/AppButton';
import BottomNav from '../components/common/BottomNav';
import { colors } from '../styles/colors';

const { width } = Dimensions.get('window');

interface HomeScreenProps {
  onNavigate?: (screen: string) => void;
  userName?: string;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ onNavigate, userName }) => {
  const [activeTab, setActiveTab] = useState('Home');

  // Animated values
  const greetingOpacity = useRef(new Animated.Value(0)).current;
  const subtitleOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Animate greeting in, then trigger TTS as soon as greeting is visible
    Animated.timing(greetingOpacity, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) {
        // Play TTS greeting exactly when text appears
        const name = (userName?.trim() ?? '').split(' ')[0] || 'Chef';
        voiceService.speakHomeGreeting(name);
      }
      // Animate subtitle after greeting
      Animated.timing(subtitleOpacity, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }).start();
    });
  }, [userName]);

  return (
    <View style={styles.container}>
      {/* Top Texts */}
      <View style={styles.header}>
        <Animated.Text style={[styles.greeting, { opacity: greetingOpacity }]}>
          Hi, {(userName?.trim() ?? '').split(' ')[0] || 'Chef'}!
        </Animated.Text>
        <Animated.Text style={[styles.subtitle, { opacity: subtitleOpacity }]}>
          What would you like to cook today?
        </Animated.Text>
      </View>

      {/* Image Section */}
      <View style={styles.imageContainer}>
        <Image
          source={require('../assets/images/illustrations/background_and_character/Home.png')}
          style={styles.backgroundImage}
          resizeMode="cover"
        />
      </View>

      {/* Button */}
      <View style={styles.buttonContainer}>
        <AppButton
          title="Select your ingredients"
          onPress={() => onNavigate?.('IngredientSelection')}
        />
      </View>

      {/* Bottom Nav */}
      <BottomNav activeTab={activeTab} onTabPress={setActiveTab} onNavigate={onNavigate} />
    </View>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9F7F2',
    justifyContent: 'space-between',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    position: 'relative',
  },
  greeting: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.headings,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '500',
    color: colors.bodyText,
    marginTop: 4,
  },
  imageContainer: {
    width: width,
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    position: 'relative',
  },
  backgroundImage: {
    width: '100%',
    height: 505,
  },
  buttonContainer: {
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: 65,
    marginBottom: 30,
  },
});
