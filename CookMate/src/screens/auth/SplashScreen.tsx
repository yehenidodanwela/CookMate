import React, { useEffect } from 'react';
import { View, StyleSheet, Image } from 'react-native';
import { Text } from 'react-native-paper';
import { colors, spacing, typography, theme } from '../../themes';

interface SplashScreenProps {
  onNavigate: () => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onNavigate }) => {

  useEffect(() => {
    const timer = setTimeout(() => {
      onNavigate();
    }, 2000); // 3 seconds

    return () => clearTimeout(timer);
  }, [onNavigate]);

  return (
    <View style={styles.container}>
      <Image 
        source={require('../../assets/images/illustrations/background_and_character/Logo.png')}
        style={styles.logo}
        resizeMode="contain"
      />
      
      <Text style={styles.title}>COOKMATE</Text>

      <Text style={styles.loading}>Loading...</Text>
      
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.splashBackground,
    justifyContent: 'center',
    alignItems: 'center',
  },

  logo: {
    width: 150,
    height: 150,
  },
  
  title: {
    fontWeight: '800',
    color: theme.colors.text,
    textAlign: 'center',
    letterSpacing: 0.3,
    marginTop: 0,
  },

  loading: {
    marginTop: 16,
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280', // soft gray (professional)
    letterSpacing: 0.5,
    textAlign: 'center',

  }
});

export default SplashScreen;
