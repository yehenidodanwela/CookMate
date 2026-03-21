import React, { useEffect } from 'react';
import { Audio } from 'expo-av';
import { View, StyleSheet, ImageBackground } from 'react-native';
import { Text } from 'react-native-paper';
import { colors } from '../../styles/colors';
import AppButton from '../../components/common/AppButton';
import { uiSounds } from '../../services/audio/uiSounds';




interface WelcomeScreenProps {
  onNavigate: (screen: string) => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onNavigate }) => {
  useEffect(() => {
    // Preload button-click sound
    uiSounds.preloadInteractionSounds();
  }, []);


  return (
    <View style={styles.container}>
      <ImageBackground 
        source={require('../../assets/images/illustrations/background_and_character/WelcomeScreen.png')}
        style={styles.img}
      >
        <Text style={styles.title}>COOKMATE</Text>
        <Text style={styles.text1}>Your Smart Cooking Companion</Text>
      </ImageBackground>
      <Text style={styles.question}>Ready to cook something amazing?</Text>
      <Text style={styles.text2}>
        CookMate helps you explore a world of{'\n'} 
        delicious recipes using ingredients you {'\n'}
        already have - making cooking simple, smart,{'\n'}
        safe and fun.
      </Text>
      <AppButton style={styles.button}
        title="Start Cooking"
        onPress={() => onNavigate?.('CreateAnAccount')}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -70,
    backgroundColor: '#F9F7F2',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    alignSelf: 'center',
    top: -175,
  },
  text1: {
    fontSize: 15,
    fontWeight: '400',
    color: colors.bodyText,
    textAlign: 'center',
    position: 'absolute',
    top: 148,
    alignSelf: 'center',
  },
  text2: {
    fontSize: 14,
    fontWeight: '400',
    color: colors.bodyText,
    textAlign: 'center',
  },
  img: {
    width: '100%',
    height: 600,
    justifyContent: 'center',
    alignItems: 'center',
  },
  question: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 25,
    marginTop: 30,
  },
  button: {
    marginTop: 35,
    alignSelf: 'center',
    width: '50%',
  },
});

  export default WelcomeScreen;

