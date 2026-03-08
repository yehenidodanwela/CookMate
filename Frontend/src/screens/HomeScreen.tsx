import React, { useState, useEffect, useRef } from 'react';
import { View, Animated, Image, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AppButton from '../components/common/AppButton';
import BottomNav from '../components/common/BottomNav';
import { colors } from '../styles/colors';
import { backgroundMusic } from '../services/audio/backgroundMusic';
import { uiSounds } from '../services/audio/uiSounds';

const { width } = Dimensions.get('window');

interface HomeScreenProps {
  onNavigate?: (screen: string) => void;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState('Home');
  const [isMusicMuted, setIsMusicMuted] = useState(backgroundMusic.isMuted());

  // Animated values
  const greetingOpacity = useRef(new Animated.Value(0)).current;
  const subtitleOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(greetingOpacity, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(subtitleOpacity, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleToggleMute = async () => {
    void uiSounds.playButtonClick();
    const nextMuted = await backgroundMusic.toggleMuted();
    setIsMusicMuted(nextMuted);
  };

  return (
    <View style={styles.container}>
      {/* Top Texts */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.muteButton}
          onPress={handleToggleMute}
          accessibilityRole="button"
          accessibilityLabel={isMusicMuted ? 'Unmute background music' : 'Mute background music'}
        >
          <MaterialCommunityIcons
            name={isMusicMuted ? 'volume-off' : 'volume-high'}
            size={24}
            color={colors.headings}
          />
        </TouchableOpacity>
        <Animated.Text style={[styles.greeting, { opacity: greetingOpacity }]}>
          Hi, Yeheni!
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
  muteButton: {
    position: 'absolute',
    right: 20,
    top: 58,
    zIndex: 2,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFFCC',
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
